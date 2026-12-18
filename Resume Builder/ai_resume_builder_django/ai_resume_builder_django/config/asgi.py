import os

from django.conf import settings
from django.contrib.staticfiles.handlers import ASGIStaticFilesHandler
from django.core.asgi import get_asgi_application
from django.http import Http404
from fastapi import FastAPI
from rest_framework.exceptions import APIException

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django_application = get_asgi_application()

# Import the API after Django has initialized the model registry.
from resumes.api import api_error, router


def create_application(*, serve_static):
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None, redirect_slashes=False)
    fallback = ASGIStaticFilesHandler(django_application) if serve_static else django_application
    app.state.django_application = fallback
    app.add_exception_handler(APIException, api_error)
    app.add_exception_handler(Http404, api_error)
    app.include_router(router)
    app.mount("/", fallback)
    return app


application = create_application(serve_static=settings.DEBUG)
