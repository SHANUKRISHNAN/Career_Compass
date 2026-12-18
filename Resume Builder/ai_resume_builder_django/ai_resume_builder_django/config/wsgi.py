from a2wsgi import ASGIMiddleware

from .asgi import create_application

# Django's runserver serves its own static files when configured to do so.
application = ASGIMiddleware(create_application(serve_static=False))
