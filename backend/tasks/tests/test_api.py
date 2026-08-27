import pytest

from tasks.models import Task

TASKS_URL = "/api/tasks/"


def detail_url(task_id):
    return f"{TASKS_URL}{task_id}/"


class TestTeamMemberEndpoint:
    def test_list(self, api_client, member, other_member):
        response = api_client.get("/api/team-members/")
        assert response.status_code == 200
        data = response.json()
        assert [m["name"] for m in data] == ["Amelia", "James"]
        assert data[0]["role"] == "Tutor Coordinator"
        assert data[0]["avatar_color"] == "#F5821F"


class TestTaskList:
    def test_list_shape_and_order(self, api_client, member, task):
        newer = Task.objects.create(title="Newer task")
        response = api_client.get(TASKS_URL)
        assert response.status_code == 200
        data = response.json()
        assert [t["id"] for t in data] == [newer.id, task.id]
        first = data[1]
        assert first["title"] == task.title
        assert first["assignee"] == member.id
        assert first["assignee_detail"]["name"] == "Amelia"
        assert first["priority"] == "high"

    def test_list_is_single_query(
        self, api_client, task, django_assert_num_queries
    ):
        Task.objects.create(title="Another")
        with django_assert_num_queries(1):
            response = api_client.get(TASKS_URL)
        assert response.status_code == 200


class TestTaskCreate:
    def test_create(self, api_client, member):
        payload = {
            "title": "Book parent onboarding call",
            "description": "New Year 7 family",
            "assignee": member.id,
            "priority": "high",
            "due_date": "2026-09-15",
        }
        response = api_client.post(TASKS_URL, payload, format="json")
        assert response.status_code == 201
        data = response.json()
        assert data["is_complete"] is False
        assert data["assignee_detail"]["name"] == "Amelia"
        assert Task.objects.filter(id=data["id"]).exists()

    def test_create_minimal(self, api_client, clean_db):
        response = api_client.post(TASKS_URL, {"title": "Just a title"}, format="json")
        assert response.status_code == 201
        assert response.json()["priority"] == "medium"

    def test_missing_title_rejected(self, api_client, clean_db):
        response = api_client.post(TASKS_URL, {"description": "no title"}, format="json")
        assert response.status_code == 400
        assert "title" in response.json()

    def test_blank_title_rejected(self, api_client, clean_db):
        response = api_client.post(TASKS_URL, {"title": ""}, format="json")
        assert response.status_code == 400
        assert "title" in response.json()

    def test_invalid_priority_rejected(self, api_client, clean_db):
        response = api_client.post(
            TASKS_URL, {"title": "T", "priority": "urgent"}, format="json"
        )
        assert response.status_code == 400
        assert "priority" in response.json()

    def test_title_too_long_rejected(self, api_client, clean_db):
        response = api_client.post(TASKS_URL, {"title": "x" * 201}, format="json")
        assert response.status_code == 400
        assert "title" in response.json()


class TestTaskUpdate:
    def test_patch_fields(self, api_client, task, other_member):
        response = api_client.patch(
            detail_url(task.id),
            {"title": "Updated title", "assignee": other_member.id, "priority": "low"},
            format="json",
        )
        assert response.status_code == 200
        task.refresh_from_db()
        assert task.title == "Updated title"
        assert task.assignee == other_member
        assert task.priority == "low"

    def test_toggle_complete_and_back(self, api_client, task):
        response = api_client.patch(
            detail_url(task.id), {"is_complete": True}, format="json"
        )
        assert response.status_code == 200
        assert response.json()["is_complete"] is True

        response = api_client.patch(
            detail_url(task.id), {"is_complete": False}, format="json"
        )
        assert response.status_code == 200
        task.refresh_from_db()
        assert task.is_complete is False

    def test_patch_unknown_task_404(self, api_client, clean_db):
        response = api_client.patch(
            detail_url(9999), {"is_complete": True}, format="json"
        )
        assert response.status_code == 404


class TestTaskDelete:
    def test_delete(self, api_client, task):
        response = api_client.delete(detail_url(task.id))
        assert response.status_code == 204
        assert not Task.objects.filter(id=task.id).exists()

    def test_delete_unknown_404(self, api_client, clean_db):
        assert api_client.delete(detail_url(9999)).status_code == 404


class TestTaskFilters:
    @pytest.fixture
    def tasks(self, member, other_member):
        return {
            "invoice": Task.objects.create(
                title="Chase unpaid invoice",
                description="September Weekly block",
                assignee=member,
                priority="high",
            ),
            "rota": Task.objects.create(
                title="Publish tutor rota",
                assignee=other_member,
                priority="low",
                is_complete=True,
            ),
            "applications": Task.objects.create(
                title="Review tutor applications",
                description="Three new KS2 applicants",
                priority="medium",
            ),
        }

    def ids(self, response):
        return {t["id"] for t in response.json()}

    def test_search_matches_title(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"search": "invoice"})
        assert self.ids(response) == {tasks["invoice"].id}

    def test_search_matches_description(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"search": "applicants"})
        assert self.ids(response) == {tasks["applications"].id}

    def test_search_is_case_insensitive(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"search": "INVOICE"})
        assert self.ids(response) == {tasks["invoice"].id}

    def test_status_complete(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"status": "complete"})
        assert self.ids(response) == {tasks["rota"].id}

    def test_status_incomplete(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"status": "incomplete"})
        assert self.ids(response) == {
            tasks["invoice"].id,
            tasks["applications"].id,
        }

    def test_assignee(self, api_client, tasks, member):
        response = api_client.get(TASKS_URL, {"assignee": member.id})
        assert self.ids(response) == {tasks["invoice"].id}

    def test_priority(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"priority": "high"})
        assert self.ids(response) == {tasks["invoice"].id}

    def test_combined_filters(self, api_client, tasks, member):
        response = api_client.get(
            TASKS_URL,
            {"search": "invoice", "status": "incomplete", "assignee": member.id},
        )
        assert self.ids(response) == {tasks["invoice"].id}

    def test_non_numeric_assignee_ignored(self, api_client, tasks):
        response = api_client.get(TASKS_URL, {"assignee": "abc"})
        assert response.status_code == 200
        assert len(self.ids(response)) == 3
