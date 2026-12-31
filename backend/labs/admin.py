from django.contrib import admin
from .models import Lab, Run

@admin.register(Lab)
class LabAdmin(admin.ModelAdmin):
    list_display = ("name", "template", "region", "status", "created_at")
    search_fields = ("name", "id")
    list_filter = ("status", "region")


@admin.register(Run)
class RunAdmin(admin.ModelAdmin):
    list_display = ("id", "lab_name", "scenario_name", "date")
    readonly_fields = ("id", "lab", "lab_name", "scenario_id", "scenario_name", "date", "findings")
    def has_add_permission(self, request):
        return False
