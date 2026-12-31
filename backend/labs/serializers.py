def lab_data(lab):
    return {
        "id": lab.pk, "name": lab.name, "template": lab.template, "region": lab.region,
        "status": lab.status, "resources": lab.resources, "createdAt": lab.created_at.isoformat(),
    }


def run_data(run):
    return {
        "id": run.pk, "labId": run.lab_id, "labName": run.lab_name,
        "scenarioId": run.scenario_id, "scenarioName": run.scenario_name,
        "date": run.date.isoformat(), "findings": run.findings,
    }
