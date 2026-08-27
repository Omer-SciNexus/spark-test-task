from rest_framework import serializers

from .models import Task, TeamMember


class TeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMember
        fields = ["id", "name", "role", "avatar_color"]


class TaskSerializer(serializers.ModelSerializer):
    # Clients write `assignee` as a member id; `assignee_detail` gives the
    # list UI everything it needs without a second request per task.
    assignee_detail = TeamMemberSerializer(source="assignee", read_only=True)

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "description",
            "is_complete",
            "assignee",
            "assignee_detail",
            "due_date",
            "priority",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]
