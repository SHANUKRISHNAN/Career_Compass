from rest_framework import serializers
from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = [
            "id", "title", "full_name", "email", "phone", "location",
            "linkedin", "github", "portfolio", "summary", "education",
            "skills", "projects", "experience", "certifications",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_skills(self, value):
        if not isinstance(value, list) or not all(isinstance(x, str) for x in value):
            raise serializers.ValidationError("Skills must be a list of text values.")
        return value

    def validate_json_list(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("This field must be a list.")
        if not all(isinstance(item, dict) for item in value):
            raise serializers.ValidationError("Each entry must be an object.")
        return value

    def validate_education(self, value):
        return self.validate_json_list(value)

    def validate_projects(self, value):
        return self.validate_json_list(value)

    def validate_experience(self, value):
        return self.validate_json_list(value)

    def validate_certifications(self, value):
        return self.validate_json_list(value)
