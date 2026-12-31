import json
from django.test import Client, TestCase
from .models import Lab, Run


class PortalTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.client.get("/api/bootstrap/")
        self.token = self.client.cookies["csrftoken"].value

    def request(self, method, path, data):
        return getattr(self.client, method)(path, json.dumps(data), content_type="application/json",
                                            HTTP_X_CSRFTOKEN=self.token)

    def test_workflow(self):
        response = self.request("post", "/api/labs/", {
            "name": "New sandbox", "template": "VPC Fundamentals", "region": "ap-northeast-2",
        })
        self.assertEqual(response.status_code, 201)
        lab = response.json()
        self.assertEqual(lab["status"], "Draft")
        self.assertEqual(lab["resources"], 4)
        payload = {"labId": lab["id"], "scenarioId": "net"}
        self.assertEqual(self.request("post", "/api/runs/", payload).status_code, 409)
        self.assertEqual(self.request("patch", f"/api/labs/{lab['id']}/status/", {"status": "Ready"}).status_code, 200)
        result = self.request("post", "/api/runs/", payload)
        self.assertEqual(result.status_code, 201)
        self.assertTrue(result.json()["findings"])
        self.assertTrue(Run.objects.filter(pk=result.json()["id"]).exists())
        self.assertEqual(Lab.objects.get(pk=lab["id"]).status, "Ready")
        self.assertIn(lab["id"], [item["id"] for item in self.client.get("/api/bootstrap/").json()["labs"]])

    def test_validation(self):
        self.assertEqual(self.request("post", "/api/labs/", {"name": " "}).status_code, 400)
        self.assertEqual(self.request("post", "/api/runs/", {"labId": "missing", "scenarioId": "net"}).status_code, 404)
        self.assertEqual(self.request("post", "/api/runs/", {"labId": "lab-001", "scenarioId": []}).status_code, 400)
        self.assertEqual(self.client.post("/api/labs/", {}, content_type="application/json").status_code, 403)

    def test_catalog_and_seed(self):
        data = self.client.get("/api/bootstrap/").json()
        self.assertEqual(len(data["scenarios"]), 4)
        self.assertEqual(len(data["templates"]), 3)
        self.assertEqual(len(data["labs"]), 2)
        self.assertEqual(len(data["runs"]), 1)
