import json
from pathlib import Path
from django.db import migrations


def seed(apps, schema_editor):
    data = json.loads((Path(__file__).resolve().parent / "demo_seed_v1.json").read_text(encoding="utf-8"))
    Lab, Run = apps.get_model("labs", "Lab"), apps.get_model("labs", "Run")
    for item in reversed(data["initialLabs"]):
        Lab.objects.get_or_create(id=item["id"], defaults={
            "name": item["name"], "template": item["template"], "region": item["region"],
            "status": item["status"], "resources": item["resources"], "created_at": item["createdAt"],
        })
    for item in reversed(data["initialRuns"]):
        Run.objects.get_or_create(id=item["id"], defaults={
            "lab_id": item["labId"], "lab_name": item["labName"], "scenario_id": item["scenarioId"],
            "scenario_name": item["scenarioName"], "date": item["date"], "findings": item["findings"],
        })


class Migration(migrations.Migration):
    dependencies = [("labs", "0001_initial")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
