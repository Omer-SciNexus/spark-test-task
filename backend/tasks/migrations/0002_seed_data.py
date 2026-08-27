# Seeds the demo team and a realistic set of tutoring-ops tasks so the app
# is usable straight after `migrate`, with no separate fixture-loading step.
import datetime

from django.db import migrations

TEAM = [
    ("Amelia", "Tutor Coordinator", "#F5821F"),
    ("James", "Ops Manager", "#2F6F8F"),
    ("Sophie", "Parent Liaison", "#C0554E"),
    ("Dan", "Tutor Success", "#5B8A4E"),
]

# (title, description, assignee name, priority, due offset in days, is_complete)
TASKS = [
    (
        "Match tutor for Year 10 GCSE Maths enquiry",
        "New enquiry from the website — needs a tutor with strong Higher-tier "
        "experience, available Tuesday or Thursday evenings.",
        "Amelia",
        "high",
        1,
        False,
    ),
    (
        "Send weekly progress summaries to Accelerator parents",
        "Collate tutor notes from this week's sessions and send the standard "
        "summary email to all Accelerator programme parents.",
        "Sophie",
        "medium",
        2,
        False,
    ),
    (
        "Review 3 new tutor applications",
        "Screen CVs and availability, then shortlist for interview. All three "
        "applied for KS2/KS3 English.",
        "Dan",
        "medium",
        4,
        False,
    ),
    (
        "Chase unpaid invoice for September Weekly block",
        "Second reminder due — invoice is now 10 days overdue. Escalate to "
        "James if no response by Friday.",
        "Sophie",
        "high",
        -3,
        False,
    ),
    (
        "Update safeguarding training records",
        "Log completed refresher certificates for all active tutors and flag "
        "anyone whose training expires this term.",
        "James",
        "high",
        -1,
        False,
    ),
    (
        "Prepare Results Day 2026 promo assets",
        "Draft social posts and email banner for GCSE results day. Copy needs "
        "sign-off before the design pass.",
        None,
        "low",
        14,
        False,
    ),
    (
        "Reschedule 11+ mock exam session",
        "Venue clash on the original date — offer families the two backup "
        "slots and confirm numbers.",
        "Amelia",
        "medium",
        3,
        True,
    ),
    (
        "Publish October tutor availability rota",
        "Collect half-term availability from all tutors and publish the "
        "shared rota.",
        "Dan",
        "low",
        None,
        True,
    ),
    (
        "Set up onboarding call for new A-Level Chemistry tutor",
        "Walk through the lesson platform, invoicing, and safeguarding "
        "policies. 30 minutes.",
        "James",
        "medium",
        6,
        False,
    ),
]


def seed(apps, schema_editor):
    TeamMember = apps.get_model("tasks", "TeamMember")
    Task = apps.get_model("tasks", "Task")

    members = {
        name: TeamMember.objects.create(name=name, role=role, avatar_color=color)
        for name, role, color in TEAM
    }

    today = datetime.date.today()
    for title, description, assignee, priority, due_offset, is_complete in TASKS:
        Task.objects.create(
            title=title,
            description=description,
            assignee=members[assignee] if assignee else None,
            priority=priority,
            due_date=(
                today + datetime.timedelta(days=due_offset)
                if due_offset is not None
                else None
            ),
            is_complete=is_complete,
        )


def unseed(apps, schema_editor):
    apps.get_model("tasks", "Task").objects.all().delete()
    apps.get_model("tasks", "TeamMember").objects.all().delete()


class Migration(migrations.Migration):
    dependencies = [("tasks", "0001_initial")]

    operations = [migrations.RunPython(seed, unseed)]
