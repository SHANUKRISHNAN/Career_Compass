from functools import wraps
from io import BytesIO

from django.core.exceptions import DisallowedHost
from django.core.handlers.asgi import ASGIRequest
from django.db import close_old_connections
from django.http import Http404
from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import FileResponse
from fastapi.routing import APIRoute
from rest_framework.exceptions import NotAcceptable
from rest_framework.generics import get_object_or_404
from rest_framework.request import Request as ParsedRequest
from rest_framework.settings import api_settings
from rest_framework.views import exception_handler
from starlette.datastructures import MutableHeaders

from .models import Resume
from .pdf_service import generate_pdf, pdf_download_name
from .serializers import ResumeSerializer


class ResumeRoute(APIRoute):
    async def handle(self, scope, receive, send):
        # Django still provides the browsable API and format negotiation errors.
        request = ASGIRequest(scope, BytesIO())
        try:
            request.get_host()
            negotiation = api_settings.DEFAULT_CONTENT_NEGOTIATION_CLASS()
            renderers = [renderer_class() for renderer_class in api_settings.DEFAULT_RENDERER_CLASSES]
            renderer, media_type = negotiation.select_renderer(ParsedRequest(request), renderers)
        except (DisallowedHost, Http404, NotAcceptable):
            renderer = None
        finally:
            request.close()

        # Django's router reserves dots in detail URLs for format suffixes.
        resume_id = scope["path_params"].get("resume_id", "")
        if renderer is None or renderer.format != "json" or "." in resume_id:
            await scope["app"].state.django_application(scope, receive, send)
            return

        scope.setdefault("state", {})["resume_renderer"] = (renderer, media_type)

        async def send_api_response(message):
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers.setdefault("Allow", ALLOWED_METHODS[self.path])
                headers.setdefault("Vary", "Accept")
                headers.setdefault("X-Content-Type-Options", "nosniff")
                headers.setdefault("X-Frame-Options", "DENY")
                headers.setdefault("Referrer-Policy", "same-origin")
                if scope.get("scheme") == "https":
                    headers.setdefault("Cross-Origin-Opener-Policy", "same-origin")
            await send(message)

        await super().handle(scope, receive, send_api_response)


ROOT = "/api/"
COLLECTION = "/api/resumes/"
DETAIL = "/api/resumes/{resume_id}/"
PDF = "/api/resumes/{resume_id}/generate_pdf/"
ALLOWED_METHODS = {
    ROOT: "GET, HEAD, OPTIONS",
    COLLECTION: "GET, POST, HEAD, OPTIONS",
    DETAIL: "GET, PUT, PATCH, DELETE, HEAD, OPTIONS",
    PDF: "POST, OPTIONS",
}
router = APIRouter(route_class=ResumeRoute)


def database_request(endpoint):
    # FastAPI runs these endpoints in worker threads. Close Django connections
    # in the same thread when each request is finished.
    @wraps(endpoint)
    def run(*args, **kwargs):
        close_old_connections()
        try:
            return endpoint(*args, **kwargs)
        finally:
            close_old_connections()

    return run


async def api_body(request: Request):
    body_file = await request.app.state.django_application.read_body(request.receive)
    django_request = ASGIRequest(request.scope, body_file)
    try:
        yield ParsedRequest(
            django_request,
            parsers=[parser_class() for parser_class in api_settings.DEFAULT_PARSER_CLASSES],
        )
    finally:
        django_request.close()


def api_json(request, data, status_code=200):
    renderer, media_type = request.state.resume_renderer
    return Response(
        content=renderer.render(data, accepted_media_type=media_type),
        status_code=status_code,
        media_type=renderer.media_type,
    )


async def api_error(request, exc):
    response = exception_handler(exc, {})
    return api_json(request, response.data, response.status_code)


@router.get(ROOT)
def api_root(request: Request):
    return api_json(request, {"resumes": str(request.url_for("resume-list"))})


@router.get(COLLECTION, name="resume-list")
@database_request
def list_resumes(request: Request):
    return api_json(request, ResumeSerializer(Resume.objects.all(), many=True).data)


@router.post(COLLECTION, status_code=201)
@database_request
def create_resume(request: Request, payload=Depends(api_body)):
    serializer = ResumeSerializer(data=payload.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return api_json(request, serializer.data, 201)


@router.get(DETAIL)
@database_request
def retrieve_resume(request: Request, resume_id: str):
    resume = get_object_or_404(Resume, pk=resume_id)
    return api_json(request, ResumeSerializer(resume).data)


@router.put(DETAIL)
@router.patch(DETAIL)
@database_request
def update_resume(request: Request, resume_id: str, payload=Depends(api_body)):
    resume = get_object_or_404(Resume, pk=resume_id)
    serializer = ResumeSerializer(resume, data=payload.data, partial=request.method == "PATCH")
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return api_json(request, serializer.data)


@router.delete(DETAIL, status_code=204, response_class=Response)
@database_request
def delete_resume(resume_id: str):
    get_object_or_404(Resume, pk=resume_id).delete()
    return Response(status_code=204)


@router.post(PDF, response_class=FileResponse)
@database_request
def download_resume_pdf(request: Request, resume_id: str):
    resume = get_object_or_404(Resume, pk=resume_id)
    try:
        pdf_path = generate_pdf(resume)
    except RuntimeError as exc:
        return api_json(request, {"detail": str(exc)}, 503)
    return FileResponse(
        pdf_path, media_type="application/pdf", filename=pdf_download_name(resume)
    )
