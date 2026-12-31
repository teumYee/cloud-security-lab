from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health),
    path("bootstrap/", views.bootstrap),
    path("labs/", views.labs),
    path("labs/<str:lab_id>/status/", views.status),
    path("runs/", views.runs),
]
