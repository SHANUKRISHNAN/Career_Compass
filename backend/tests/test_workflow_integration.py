"""Mocked end-to-end regression tests for the student/recruiter job workflow.

These exercise the real FastAPI routing, request validation, role checks and
service orchestration without requiring live Supabase credentials.
"""
from __future__ import annotations

from collections.abc import Iterator
import json
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.api import jobs as jobs_api
from app.api.auth import require_user
from app.core.config import Settings, settings
from app.main import app

STUDENT = {
    "id": "11111111-1111-4111-8111-111111111111",
    "email": "student@example.com",
    "_access_token": "test-student-token",
}
COMPANY_USER = {
    "id": "22222222-2222-4222-8222-222222222222",
    "email": "recruiter@example.com",
    "_access_token": "test-company-token",
}
JOB_ID = "33333333-3333-4333-8333-333333333333"
APPLICATION_ID = "44444444-4444-4444-8444-444444444444"
COMPANY_ID = "55555555-5555-4555-8555-555555555555"


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _set_user(user: dict[str, Any]) -> None:
    app.dependency_overrides[require_user] = lambda: user


def _job_payload(**overrides: Any) -> dict[str, Any]:
    return {
        "title": "Junior Python Developer",
        "description": "Build and maintain Python APIs, write automated tests, and collaborate with the product team.",
        "location": "Kozhikode, Kerala",
        "employment_type": "full_time",
        "required_skills": ["Python", "FastAPI"],
        "salary_min": 250000,
        "salary_max": 400000,
        **overrides,
    }


@pytest.fixture
def external_job_search(monkeypatch: pytest.MonkeyPatch) -> None:
    async def fake_select(table, query, token):
        assert table == "profiles"
        assert query == "select=id,role&id=eq." + STUDENT["id"]
        assert token == STUDENT["_access_token"]
        return [{"role": "student"}]

    _set_user(STUDENT)
    monkeypatch.setattr(jobs_api, "rest_select", fake_select)


def test_external_jobs_use_jooble_key_from_dotenv(client, monkeypatch, tmp_path: Path, external_job_search):
    monkeypatch.delenv("JOOBLE_API_KEY", raising=False)
    env_file = tmp_path / ".env"
    env_file.write_text("JOOBLE_API_KEY=india-test-key\n", encoding="utf-8")
    monkeypatch.setattr(settings, "jooble_api_key", Settings(_env_file=env_file).jooble_api_key)
    listings = [{"id": 1, "title": "Developer", "link": "https://in.jooble.org/jdp/1"}]

    def jooble(request):
        assert request.method == "POST"
        assert str(request.url) == "https://in.jooble.org/api/india-test-key"
        assert json.loads(request.content) == {"keywords": "C++ Developer", "location": "Kochi"}
        return httpx.Response(200, json={"jobs": listings})

    async_client = httpx.AsyncClient
    monkeypatch.setattr(jobs_api.httpx, "AsyncClient", lambda **kwargs: async_client(transport=httpx.MockTransport(jooble), **kwargs))
    response = client.get("/api/v1/jobs/external", params={"search": "  C++ Developer ", "location": " Kochi "})

    assert response.status_code == 200
    assert response.json() == listings


@pytest.mark.parametrize(("status_code", "payload", "expected"), [
    (200, {"jobs": []}, 200),
    (200, {"jobs": None}, 502),
    (200, {"jobs": ["invalid listing"]}, 502),
    (429, {"error": "Rate limit"}, 502),
])
def test_external_jobs_handle_jooble_responses(client, monkeypatch, external_job_search, status_code, payload, expected):
    monkeypatch.setattr(settings, "jooble_api_key", SecretStr("india-test-key"))
    transport = httpx.MockTransport(lambda request: httpx.Response(status_code, json=payload))
    async_client = httpx.AsyncClient
    monkeypatch.setattr(jobs_api.httpx, "AsyncClient", lambda **kwargs: async_client(transport=transport, **kwargs))

    response = client.get("/api/v1/jobs/external", params={"search": "Developer", "location": "Kochi"})

    assert response.status_code == expected
    if expected == 200:
        assert response.json() == []
    else:
        assert "Jooble" in response.json()["detail"]


def test_external_jobs_report_missing_configuration_and_blank_search(client, monkeypatch, external_job_search):
    monkeypatch.setattr(settings, "jooble_api_key", SecretStr(" "))
    assert client.get("/api/v1/jobs/external", params={"search": " ", "location": "Kochi"}).status_code == 422
    assert client.get("/api/v1/jobs/external", params={"search": "Developer", "location": "Kochi"}).status_code == 503


def test_verified_recruiter_can_create_published_job(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": COMPANY_USER["id"], "role": "company"}]
        if table == "company_members":
            return [{"company_id": COMPANY_ID, "member_role": "owner", "companies": {
                "id": COMPANY_ID, "name": "Example Tech", "verification_status": "verified"
            }}]
        return []

    async def fake_insert(table: str, payload: dict[str, Any], token: str) -> list[dict[str, Any]]:
        assert table == "jobs"
        assert payload["company_id"] == COMPANY_ID
        assert payload["created_by"] == COMPANY_USER["id"]
        return [{"id": JOB_ID, **payload}]

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    monkeypatch.setattr(jobs_api, "rest_insert", fake_insert)
    _set_user(COMPANY_USER)

    response = client.post("/api/v1/jobs", json=_job_payload())

    assert response.status_code == 201
    assert response.json()["id"] == JOB_ID
    assert response.json()["status"] == "published"


def test_unverified_recruiter_cannot_publish_job(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": COMPANY_USER["id"], "role": "company"}]
        if table == "company_members":
            return [{"company_id": COMPANY_ID, "member_role": "owner", "companies": {
                "id": COMPANY_ID, "name": "Pending Tech", "verification_status": "pending"
            }}]
        return []

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    _set_user(COMPANY_USER)

    response = client.post("/api/v1/jobs", json=_job_payload())

    assert response.status_code == 403
    assert "verified" in response.json()["detail"].lower()


def test_student_can_apply_to_published_job(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": STUDENT["id"], "role": "student"}]
        if table == "jobs":
            return [{"id": JOB_ID, "status": "published", "company_id": COMPANY_ID, "title": "Junior Python Developer"}]
        return []

    async def fake_insert(table: str, payload: dict[str, Any], token: str) -> list[dict[str, Any]]:
        assert table == "job_applications"
        assert payload["job_id"] == JOB_ID
        assert payload["applicant_id"] == STUDENT["id"]
        return [{"id": APPLICATION_ID, "status": "submitted", **payload}]

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    monkeypatch.setattr(jobs_api, "rest_insert", fake_insert)
    _set_user(STUDENT)

    response = client.post(f"/api/v1/jobs/{JOB_ID}/apply", json={"cover_letter": "I am interested in this role."})

    assert response.status_code == 201
    assert response.json()["id"] == APPLICATION_ID
    assert response.json()["status"] == "submitted"


def test_student_cannot_apply_to_closed_or_missing_job(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": STUDENT["id"], "role": "student"}]
        return []  # No published job matched the API filter.

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    _set_user(STUDENT)

    response = client.post(f"/api/v1/jobs/{JOB_ID}/apply", json={"cover_letter": "Please consider my application."})

    assert response.status_code == 404
    assert "no longer available" in response.json()["detail"].lower()


def test_recruiter_can_update_only_an_application_for_their_company(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api
    patched: list[dict[str, Any]] = []

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": COMPANY_USER["id"], "role": "company"}]
        if table == "company_members":
            return [{"company_id": COMPANY_ID, "member_role": "owner", "companies": {
                "id": COMPANY_ID, "name": "Example Tech", "verification_status": "verified"
            }}]
        if table == "job_applications":
            return [{"id": APPLICATION_ID, "job_id": JOB_ID}]
        if table == "jobs":
            return [{"id": JOB_ID}]
        return []

    async def fake_patch(table: str, query: str, payload: dict[str, Any], token: str) -> None:
        patched.append({"table": table, "payload": payload})

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    monkeypatch.setattr(jobs_api, "rest_patch", fake_patch)
    _set_user(COMPANY_USER)

    response = client.patch(
        f"/api/v1/company/applications/{APPLICATION_ID}",
        json={"status": "shortlisted", "recruiter_note": "Invite for a technical interview."},
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Application status updated."
    assert patched == [{"table": "job_applications", "payload": {
        "status": "shortlisted", "recruiter_note": "Invite for a technical interview."
    }}]


def test_recruiter_cannot_update_application_from_another_company(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api import jobs as jobs_api

    async def fake_select(table: str, query: str, token: str) -> list[dict[str, Any]]:
        if table == "profiles":
            return [{"id": COMPANY_USER["id"], "role": "company"}]
        if table == "company_members":
            return [{"company_id": COMPANY_ID, "member_role": "owner", "companies": {
                "id": COMPANY_ID, "name": "Example Tech", "verification_status": "verified"
            }}]
        if table == "job_applications":
            return [{"id": APPLICATION_ID, "job_id": JOB_ID}]
        if table == "jobs":
            return []  # Job is not owned by the signed-in company.
        return []

    monkeypatch.setattr(jobs_api, "rest_select", fake_select)
    _set_user(COMPANY_USER)

    response = client.patch(
        f"/api/v1/company/applications/{APPLICATION_ID}",
        json={"status": "rejected"},
    )

    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()
