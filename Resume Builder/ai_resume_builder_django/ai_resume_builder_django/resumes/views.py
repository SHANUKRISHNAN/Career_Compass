from django.http import FileResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Resume
from .serializers import ResumeSerializer
from .pdf_service import generate_pdf, pdf_download_name


class ResumeViewSet(viewsets.ModelViewSet):
    queryset = Resume.objects.all()
    serializer_class = ResumeSerializer

    @action(detail=True, methods=["post"], url_path="generate_pdf")
    def generate_pdf_action(self, request, pk=None):
        resume = self.get_object()
        try:
            pdf_path = generate_pdf(resume)
        except RuntimeError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        return FileResponse(
            open(pdf_path, "rb"),
            as_attachment=True,
            filename=pdf_download_name(resume),
            content_type="application/pdf",
        )
