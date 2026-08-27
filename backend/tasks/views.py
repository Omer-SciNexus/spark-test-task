from django.db.models import Q
from rest_framework import viewsets

from .models import Task, TeamMember
from .serializers import TaskSerializer, TeamMemberSerializer


class TeamMemberViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TeamMember.objects.all()
    serializer_class = TeamMemberSerializer


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        # select_related avoids an N+1: without it, serializing each task's
        # assignee would issue one extra query per row.
        queryset = Task.objects.select_related("assignee")

        params = self.request.query_params

        search = params.get("search")
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        status = params.get("status")
        if status in ("complete", "incomplete"):
            queryset = queryset.filter(is_complete=(status == "complete"))

        assignee = params.get("assignee")
        if assignee and assignee.isdigit():
            queryset = queryset.filter(assignee_id=assignee)

        priority = params.get("priority")
        if priority:
            queryset = queryset.filter(priority=priority)

        return queryset
