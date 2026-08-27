from tasks.models import Task, TeamMember


class TestTaskModel:
    def test_defaults(self, clean_db):
        task = Task.objects.create(title="Minimal task")
        assert task.is_complete is False
        assert task.priority == Task.Priority.MEDIUM
        assert task.assignee is None
        assert task.due_date is None
        assert task.description == ""
        assert task.created_at is not None

    def test_ordering_newest_first(self, clean_db):
        first = Task.objects.create(title="Older")
        second = Task.objects.create(title="Newer")
        assert list(Task.objects.all()) == [second, first]

    def test_str(self, clean_db):
        assert str(Task.objects.create(title="A task")) == "A task"

    def test_deleting_assignee_keeps_task(self, task, member):
        member.delete()
        task.refresh_from_db()
        assert task.assignee is None


class TestTeamMemberModel:
    def test_str_includes_role(self, member):
        assert str(member) == "Amelia (Tutor Coordinator)"


class TestSeedData:
    def test_migration_seeds_team_and_tasks(self, db):
        assert TeamMember.objects.count() == 4
        assert Task.objects.count() == 9
        roles = set(TeamMember.objects.values_list("role", flat=True))
        assert "Tutor Coordinator" in roles
        # A sensible demo mix: both states, all priorities represented.
        assert Task.objects.filter(is_complete=True).exists()
        assert Task.objects.filter(is_complete=False).exists()
        assert set(Task.objects.values_list("priority", flat=True)) == {
            "low",
            "medium",
            "high",
        }
