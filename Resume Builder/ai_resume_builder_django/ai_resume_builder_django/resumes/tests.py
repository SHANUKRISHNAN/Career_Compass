from pathlib import Path
from subprocess import CompletedProcess
from tempfile import TemporaryDirectory
from unittest.mock import patch

from asgiref.sync import sync_to_async
from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TransactionTestCase
from httpx import ASGITransport, AsyncClient
from pymupdf import open as open_pdf

from config.asgi import application, create_application

from .latex_utils import latex_escape, safe_url
from .models import Resume


class ResumeApiTests(TransactionTestCase):
    def api_client(self):
        return AsyncClient(transport=ASGITransport(app=application), base_url="http://localhost")

    async def test_resume_lifecycle_and_existing_rows(self):
        existing = await Resume.objects.acreate(title="Existing resume")
        async with self.api_client() as client:
            response = await client.post("/api/resumes/", json={
                "title": "Test Resume", "full_name": "Test Person",
                "skills": ["Python", "SQL"], "education": [],
            })
            self.assertEqual(response.status_code, 201)
            saved = response.json()
            url = f"/api/resumes/{saved['id']}/"
            self.assertEqual((await client.get(url)).json(), saved)
            self.assertEqual((await client.get("/api/")).json(), {
                "resumes": "http://localhost/api/resumes/",
            })
            listing = (await client.get("/api/resumes/")).json()
            self.assertEqual([resume["id"] for resume in listing], [saved["id"], existing.pk])

            updated = await client.put(url, json={"full_name": "Updated Person"})
            self.assertEqual(updated.status_code, 200)
            self.assertEqual(updated.json()["full_name"], "Updated Person")
            self.assertEqual(updated.json()["skills"], ["Python", "SQL"])
            patched = await client.patch(url, json={"skills": ["SQL"]})
            self.assertEqual(patched.status_code, 200)
            self.assertEqual(patched.json()["full_name"], "Updated Person")
            self.assertEqual(patched.json()["skills"], ["SQL"])
            self.assertEqual(patched.json()["created_at"], saved["created_at"])

            deleted = await client.delete(url)
            self.assertEqual(deleted.status_code, 204)
            self.assertEqual(deleted.content, b"")
            self.assertEqual((await client.get(url)).status_code, 404)
            self.assertTrue(await Resume.objects.filter(pk=existing.pk).aexists())

    async def test_validation_and_api_compatibility(self):
        async with self.api_client() as client:
            response = await client.post("/api/resumes/", json={
                "skills": [123], "projects": ["description"], "email": "invalid",
            })
            self.assertEqual(response.status_code, 400)
            self.assertEqual(response.json(), {
                "skills": ["Skills must be a list of text values."],
                "projects": ["Each entry must be an object."],
                "email": ["Enter a valid email address."],
            })
            broken = await client.post(
                "/api/resumes/", content="{", headers={"Content-Type": "application/json"}
            )
            self.assertEqual(broken.status_code, 400)
            unsupported = await client.post(
                "/api/resumes/", content="text", headers={"Content-Type": "text/plain"}
            )
            self.assertEqual(unsupported.status_code, 415)
            form = await client.post("/api/resumes/", data={"full_name": "Form User"})
            self.assertEqual(form.status_code, 201)
            self.assertEqual(form.json()["title"], "My Resume")

            suffix = await client.get(f"/api/resumes/{form.json()['id']}.json")
            self.assertEqual(suffix.json(), form.json())
            browsable = await client.get("/api/resumes/", headers={"Accept": "text/html"})
            self.assertEqual(browsable.status_code, 200)
            self.assertIn("Django REST framework", browsable.text)
            options = await client.options("/api/resumes/")
            self.assertEqual(options.status_code, 200)
            self.assertEqual(options.headers["Allow"], "GET, POST, HEAD, OPTIONS")
            self.assertEqual((await client.head("/api/resumes/")).status_code, 200)
            redirect = await client.get("/api/resumes")
            self.assertEqual(redirect.status_code, 301)
            self.assertEqual(redirect.headers["Location"], "/api/resumes/")

    async def test_pdf_download_and_compiler_error(self):
        resume = await Resume.objects.acreate(full_name="Test Person", summary="C++ & SQL_101")
        url = f"/api/resumes/{resume.pk}/generate_pdf/"
        async with self.api_client() as client:
            with TemporaryDirectory() as directory:
                fixture = Path(directory) / "fixture.pdf"
                with open_pdf() as pdf:
                    pdf.new_page().insert_text((72, 72), "Test Person")
                    pdf.save(fixture)

                def compile_fixture(command, *, cwd, **kwargs):
                    source = (cwd / "resume.tex").read_text(encoding="utf-8")
                    self.assertIn(r"C++ \& SQL\_101", source)
                    (cwd / "resume.pdf").write_bytes(fixture.read_bytes())
                    return CompletedProcess(command, 0, stdout="", stderr="")

                with (
                    patch("resumes.pdf_service.GENERATED_DIR", Path(directory) / "generated"),
                    patch("resumes.pdf_service.shutil.which", return_value="test-lualatex"),
                    patch("resumes.pdf_service.subprocess.run", side_effect=compile_fixture),
                ):
                    response = await client.post(url)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.headers["Content-Type"], "application/pdf")
                self.assertEqual(
                    response.headers["Content-Disposition"], 'attachment; filename="Test_Person_resume.pdf"'
                )
                self.assertEqual(response.content, fixture.read_bytes())

            with patch("resumes.pdf_service.shutil.which", return_value=None):
                failure = await client.post(url)
            self.assertEqual(failure.status_code, 503)
            self.assertIn("was not found", failure.json()["detail"])

    async def test_editor_and_django_admin(self):
        await sync_to_async(get_user_model().objects.create_superuser)(
            username="test-admin", password="test-password"
        )
        await Resume.objects.acreate(title="Visible in admin")
        async with self.api_client() as client:
            editor = await client.get("/")
            self.assertEqual(editor.status_code, 200)
            self.assertIn('id="resumeForm"', editor.text)
            self.assertIn('src="/static/app.js"', editor.text)

            admin = await client.get("/admin/resumes/resume/")
            login_url = admin.headers["Location"]
            self.assertEqual(admin.status_code, 302)
            self.assertTrue(login_url.startswith("/admin/login/"))
            login_form = await client.get(login_url)
            self.assertEqual(login_form.status_code, 200)
            login = await client.post(login_url, data={
                "username": "test-admin", "password": "test-password",
                "csrfmiddlewaretoken": client.cookies["csrftoken"],
            })
            self.assertEqual(login.status_code, 302)
            resume_admin = await client.get(login.headers["Location"])
            self.assertEqual(resume_admin.status_code, 200)
            self.assertIn("Visible in admin", resume_admin.text)


class LatexTests(SimpleTestCase):

    def test_latex_escaping(self):
        self.assertEqual(latex_escape("C++ & SQL_101"), r"C++ \& SQL\_101")

    def test_rejects_non_http_url(self):
        self.assertEqual(safe_url("javascript:alert(1)"), "")


class StaticFileTests(SimpleTestCase):
    async def test_local_editor_and_admin_assets(self):
        app = create_application(serve_static=True)
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://localhost") as client:
            for path in ("/static/styles.css", "/static/app.js", "/static/admin/css/base.css"):
                response = await client.get(path)
                self.assertEqual(response.status_code, 200, path)
                self.assertTrue(response.content, path)
