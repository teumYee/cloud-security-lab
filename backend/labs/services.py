from uuid import uuid4
from django.db import transaction
from django.utils import timezone
from .catalog import FINDINGS, REGIONS, SCENARIOS, TEMPLATES
from .models import Lab, Run


class InvalidInput(ValueError):
    pass


class Conflict(ValueError):
    pass


def create_lab(data):
    name, template, region = (data.get(key) for key in ("name", "template", "region"))
    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 64:
        raise InvalidInput("Environment name must be 1–64 characters.")
    if not isinstance(template, str) or template not in TEMPLATES:
        raise InvalidInput("Unknown template.")
    if not isinstance(region, str) or region not in REGIONS:
        raise InvalidInput("Unknown region.")
    return Lab.objects.create(
        id=f"lab-{uuid4().hex}", name=name.strip(), template=template, region=region,
        resources=TEMPLATES[template]["resources"], created_at=timezone.localdate(),
    )


def change_status(lab_id, data):
    status = data.get("status")
    if status not in (Lab.Status.READY, Lab.Status.STOPPED):
        raise InvalidInput("Status must be Ready or Stopped.")
    lab = Lab.objects.get(pk=lab_id)
    lab.status = status
    lab.save(update_fields=["status"])
    return lab


@transaction.atomic
def simulate(data):
    lab_id, scenario_id = data.get("labId"), data.get("scenarioId")
    if not isinstance(lab_id, str) or not lab_id:
        raise InvalidInput("A lab ID is required.")
    if not isinstance(scenario_id, str) or scenario_id not in SCENARIOS:
        raise InvalidInput("Unknown scenario.")
    lab = Lab.objects.select_for_update().get(pk=lab_id)
    if lab.status != Lab.Status.READY:
        raise Conflict("The lab must be Ready.")
    scenario = SCENARIOS[scenario_id]
    return Run.objects.create(
        id=f"run-{uuid4().hex}", lab=lab, lab_name=lab.name,
        scenario_id=scenario_id, scenario_name=scenario["name"],
        date=timezone.localdate(), findings=FINDINGS[scenario_id],
    )
