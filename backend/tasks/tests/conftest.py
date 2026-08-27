import pytest
from rest_framework.test import APIClient

from tasks.models import Task, TeamMember


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def clean_db(db):
    # The seed data migration runs in the test database too; tests that
    # assert on exact contents start from a blank slate instead.
    Task.objects.all().delete()
    TeamMember.objects.all().delete()


@pytest.fixture
def member(clean_db):
    return TeamMember.objects.create(
        name="Amelia", role="Tutor Coordinator", avatar_color="#F5821F"
    )


@pytest.fixture
def other_member(clean_db):
    return TeamMember.objects.create(
        name="James", role="Ops Manager", avatar_color="#2F6F8F"
    )


@pytest.fixture
def task(member):
    return Task.objects.create(
        title="Match tutor for Year 10 GCSE Maths enquiry",
        description="Needs Higher-tier experience.",
        assignee=member,
        priority=Task.Priority.HIGH,
        due_date="2026-09-01",
    )
