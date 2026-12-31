from django.db import models

class Lab(models.Model):
    class Status(models.TextChoices):
        DRAFT = "Draft"
        READY = "Ready"
        STOPPED = "Stopped"

    id = models.CharField(primary_key=True, max_length=40)
    name = models.CharField(max_length=64)
    template = models.CharField(max_length=64)
    region = models.CharField(max_length=32)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    resources = models.PositiveIntegerField()
    created_at = models.DateField()
    created_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_on", "id"]

    def __str__(self):
        return self.name


class Run(models.Model):
    id = models.CharField(primary_key=True, max_length=40)
    lab = models.ForeignKey(Lab, on_delete=models.PROTECT, related_name="runs")
    lab_name = models.CharField(max_length=64)
    scenario_id = models.CharField(max_length=32)
    scenario_name = models.CharField(max_length=100)
    date = models.DateField()
    findings = models.JSONField(default=list)
    created_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_on", "id"]

    def __str__(self):
        return self.scenario_name
