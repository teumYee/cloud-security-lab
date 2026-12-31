import json
from functools import wraps
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods
from . import services
from .catalog import SCENARIOS, TEMPLATES
from .models import Lab, Run
from .serializers import lab_data, run_data


def api_errors(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        try:
            return view(request, *args, **kwargs)
        except (services.InvalidInput, json.JSONDecodeError, UnicodeDecodeError) as exc:
            return JsonResponse({"error": str(exc)}, status=400)
        except Lab.DoesNotExist:
            return JsonResponse({"error": "Lab not found."}, status=404)
        except services.Conflict as exc:
            return JsonResponse({"error": str(exc)}, status=409)
    return wrapped


def json_body(request):
    if request.content_type != "application/json":
        raise services.InvalidInput("Expected application/json.")
    body = json.loads(request.body)
    if not isinstance(body, dict):
        raise services.InvalidInput("Expected a JSON object.")
    return body


@require_GET
def health(request):
    return JsonResponse({"status": "ok", "mode": "simulation"})


@require_GET
@ensure_csrf_cookie
def bootstrap(request):
    return JsonResponse({
        "labs": [lab_data(lab) for lab in Lab.objects.all()],
        "runs": [run_data(run) for run in Run.objects.all()],
        "templates": list(TEMPLATES.values()),
        "scenarios": list(SCENARIOS.values()),
    })


@require_http_methods(["GET", "POST"])
@api_errors
def labs(request):
    if request.method == "GET":
        return JsonResponse([lab_data(lab) for lab in Lab.objects.all()], safe=False)
    return JsonResponse(lab_data(services.create_lab(json_body(request))), status=201)


@require_http_methods(["PATCH"])
@api_errors
def status(request, lab_id):
    return JsonResponse(lab_data(services.change_status(lab_id, json_body(request))))


@require_http_methods(["GET", "POST"])
@api_errors
def runs(request):
    if request.method == "GET":
        return JsonResponse([run_data(run) for run in Run.objects.all()], safe=False)
    return JsonResponse(run_data(services.simulate(json_body(request))), status=201)
