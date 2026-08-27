from rest_framework.routers import DefaultRouter

from .views import TaskViewSet, TeamMemberViewSet

router = DefaultRouter()
router.register("team-members", TeamMemberViewSet, basename="team-member")
router.register("tasks", TaskViewSet, basename="task")

urlpatterns = router.urls
