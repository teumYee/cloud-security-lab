from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Lab",
            fields=[
                ("id", models.CharField(max_length=40, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=64)),
                ("template", models.CharField(max_length=64)),
                ("region", models.CharField(max_length=32)),
                ("status", models.CharField(choices=[("Draft", "Draft"), ("Ready", "Ready"), ("Stopped", "Stopped")], default="Draft", max_length=10)),
                ("resources", models.PositiveIntegerField()),
                ("created_at", models.DateField()),
                ("created_on", models.DateTimeField(auto_now_add=True)),
            ],
            options={"ordering": ["-created_on", "id"]},
        ),
        migrations.CreateModel(
            name="Run",
            fields=[
                ("id", models.CharField(max_length=40, primary_key=True, serialize=False)),
                ("lab_name", models.CharField(max_length=64)),
                ("scenario_id", models.CharField(max_length=32)),
                ("scenario_name", models.CharField(max_length=100)),
                ("date", models.DateField()),
                ("findings", models.JSONField(default=list)),
                ("created_on", models.DateTimeField(auto_now_add=True)),
                ("lab", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="runs", to="labs.lab")),
            ],
            options={"ordering": ["-created_on", "id"]},
        ),
    ]
