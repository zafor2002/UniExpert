"""Access rules and the workflow features, run against a throw-away database.

    python tests/test_platform_features.py
"""
import os
import sys
import tempfile
from datetime import date, timedelta

os.environ["DATABASE_URL"] = "sqlite:///" + os.path.join(tempfile.mkdtemp(), "features.db").replace("\\", "/")
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402

EMAILS = {"student": "abu.zafor@diu.edu.bd", "faculty": "shohel.arman@diu.edu.bd", "mentor": "sakib@techbridge.io",
          "coordinator": "coord@diu.edu.bd", "admin": "admin@diu.edu.bd", "auditor": "qa@diu.edu.bd"}


def expect(response, status=200):
    assert response.status_code == status, f"{response.request.method} {response.request.url} -> " \
        f"{response.status_code} (wanted {status}): {response.text[:300]}"
    return response.json()


def run(client):
    auth = {}
    for role, email in EMAILS.items():
        token = expect(client.post("/api/auth/login", json={"email": email, "password": "password123"}))["access_token"]
        auth[role] = {"Authorization": f"Bearer {token}"}
    s, f, c, a, q = (auth[k] for k in ("student", "faculty", "coordinator", "admin", "auditor"))

    # nothing works without signing in
    for url in ("/api/proposals/", "/api/matching/faculty", "/api/audit/blocks", "/api/profile/me",
                "/api/reports/accreditation/summary", "/api/chat/messages/ch-general"):
        expect(client.get(url), 401)
    expect(client.get("/api/audit/blocks", headers=s), 403)
    expect(client.get("/api/admin/users", headers=c), 403)
    expect(client.post("/api/auth/verify-mfa", json={"user_id": "exp-1", "totp_code": "123456"}), 404)
    print("1. Access rules: OK")

    # profiles
    me = expect(client.put("/api/profile/me", headers=s, json={"skills": ["Python", "BLE 5.0"], "section": "B"}))
    assert me["skills"] == ["Python", "BLE 5.0"] and me["section"] == "B"
    fac = expect(client.put("/api/profile/me", headers=f, json={"office_room": "Room 7", "slots_total": 6}))
    assert fac["office_room"] == "Room 7" and fac["slots_total"] == 6
    expect(client.put("/api/profile/me", headers=f, json={"slots_total": 0}), 400)
    print("2. Profile editing: OK")

    # proposal with milestones; ownership and role-based moves
    due = (date.today() + timedelta(days=30)).isoformat()
    p = expect(client.post("/api/proposals/", headers=s, json={
        "title": "Feature test", "problem_statement": "TinyML on ARM Cortex-M4", "primary_advisor_id": "exp-1",
        "team_members": ["Abu Zafor", "Teammate"], "milestones": [{"title": "Prototype", "due_date": due}]}))
    pid = p["id"]
    assert p["student_name"] == "Abu Zafor" and p["milestones"][0]["title"] == "Prototype"
    expect(client.put(f"/api/proposals/{pid}/status?new_status=accepted", headers=s), 403)
    expect(client.get(f"/api/proposals/{pid}", headers=auth["mentor"]), 403)
    assert any(x["id"] == pid for x in expect(client.get("/api/proposals/", headers=f)))
    assert not expect(client.get("/api/proposals/", headers=auth["mentor"]))
    expect(client.post(f"/api/proposals/{pid}/evaluation", headers=s, json={"rating": 5}), 400)
    expect(client.put(f"/api/proposals/{pid}/status?new_status=accepted", headers=f))
    assert expect(client.get("/api/notifications/", headers=s))[0]["title"] == "Request accepted"
    expect(client.post("/api/notifications/read", headers=s))
    assert all(n["is_read"] for n in expect(client.get("/api/notifications/", headers=s)))
    print("3. Proposal rules and notifications: OK")

    # workspace: milestones, links, endorsement, evaluation
    mid = p["milestones"][0]["id"]
    assert expect(client.patch(f"/api/proposals/{pid}/milestones/{mid}", headers=s,
                               json={"is_completed": True}))["is_completed"]
    extra = expect(client.post(f"/api/proposals/{pid}/milestones", headers=f,
                               json={"title": "Report", "due_date": due}))
    expect(client.delete(f"/api/proposals/{pid}/milestones/{extra['id']}", headers=f))
    expect(client.post(f"/api/proposals/{pid}/links", headers=s, json={"title": "Bad", "url": "javascript:x"}), 400)
    expect(client.post(f"/api/proposals/{pid}/links", headers=s,
                       json={"title": "Repo", "url": "https://example.org/repo"}))
    assert len(expect(client.get(f"/api/proposals/{pid}/links", headers=f))) == 1
    rating = {"milestone_title": "Prototype", "ratings": [
        {"member_id": "m1", "member_name": "Abu Zafor", "role": "Lead", "points": 50, "percentage": 50}]}
    expect(client.post(f"/api/proposals/{pid}/endorse-contributions", headers=s, json=rating), 403)
    assert expect(client.post(f"/api/proposals/{pid}/endorse-contributions", headers=f,
                              json=rating))["supervisor_name"] == "Md. Shohel Arman"
    expect(client.post(f"/api/proposals/{pid}/evaluation", headers=s, json={"rating": 5, "comment": "Great"}))
    expert = next(x for x in expect(client.get("/api/matching/faculty", headers=s)) if x["id"] == "exp-1")
    assert expert["rating"] == 5 and expert["rating_count"] == 1
    expect(client.post("/api/chat/messages", headers=s, json={"channel_id": f"project-{pid}", "content": "Hi"}))
    assert expect(client.get(f"/api/chat/messages/project-{pid}", headers=f))[0]["content"] == "Hi"
    expect(client.get(f"/api/chat/messages/project-{pid}", headers=auth["mentor"]), 403)
    print("4. Workspace, endorsement, evaluation and project chat: OK")

    # consultation booking
    day = (date.today() + timedelta(days=3)).isoformat()
    slot = expect(client.post("/api/consultations/slots", headers=f,
                              json={"date": day, "start_time": "10:00", "end_time": "10:30"}))
    expect(client.post("/api/consultations/slots", headers=f,
                       json={"date": day, "start_time": "10:15", "end_time": "10:45"}), 400)
    expect(client.post(f"/api/consultations/slots/{slot['id']}/book", headers=s, json={"slot_id": slot["id"],
                                                                                       "agenda": "Design"}))
    expect(client.post(f"/api/consultations/slots/{slot['id']}/book", headers=s, json={"slot_id": slot["id"]}), 409)
    assert expect(client.get("/api/consultations/mine", headers=s))[0]["agenda"] == "Design"
    assert not expect(client.get("/api/consultations/slots/exp-1", headers=auth["mentor"]))[0]["agenda"]
    expect(client.post(f"/api/consultations/slots/{slot['id']}/cancel", headers=s))
    expect(client.delete(f"/api/consultations/slots/{slot['id']}", headers=f))
    print("5. Consultation booking: OK")

    # coordinator
    assert expect(client.get("/api/governance/allocation", headers=c))["proposals_by_status"]["accepted"] >= 1
    expect(client.put("/api/governance/faculty/exp-2", headers=s, json={"tier": 1}), 403)
    assert expect(client.put("/api/governance/faculty/exp-2", headers=c,
                             json={"tier": 2, "tier_verified": True}))["tier_verified"]
    assert "advisors_changed" in expect(client.put("/api/governance/quota-policy", headers=c,
                                                   json={"tier1": 5, "tier2": 4, "tier3": 3}))
    d = expect(client.post("/api/governance/disputes", headers=s, json={
        "subject": "Slow response", "details": "No reply for two weeks."}))
    expect(client.put(f"/api/governance/disputes/{d['id']}", headers=c, json={"resolution": "Meeting arranged"}))
    assert expect(client.get("/api/governance/disputes", headers=s))[0]["status"] == "resolved"
    print("6. Coordinator tools and disputes: OK")

    # administrator
    terms = expect(client.post("/api/admin/taxonomy", headers=a, json={"name": "LoRaWAN", "aliases": "lora"}))
    found = expect(client.post("/api/matching/extract-entities", headers=s,
                               json={"title": "Farm", "problem_statement": "Soil sensors over LoRa radio"}))
    assert "LoRaWAN" in found["prerequisite_skills"]
    expect(client.delete(f"/api/admin/taxonomy/{terms['custom'][0]['id']}", headers=a))
    health = expect(client.get("/api/admin/health", headers=a))
    assert health["audit_chain_valid"] and health["indexed_experts"] >= 50
    mentor_id = next(u["id"] for u in expect(client.get("/api/admin/users", headers=a))
                     if u["email"] == EMAILS["mentor"])
    expect(client.put(f"/api/admin/users/{mentor_id}", headers=a, json={"is_active": False}))
    expect(client.get("/api/profile/me", headers=auth["mentor"]), 401)
    expect(client.post("/api/auth/login", json={"email": EMAILS["mentor"], "password": "password123"}), 401)
    expect(client.put(f"/api/admin/users/{mentor_id}", headers=a, json={"is_active": True}))
    print("7. Administration: OK")

    assert expect(client.get("/api/audit/verify", headers=q))["valid"]
    print("8. Audit chain still valid: OK")

    report = expect(client.get("/api/reports/accreditation/summary", headers=q))
    assert report["total_faculty"] > 0 and report["total_students_supervised"] >= 1
    for kind, start in (("pdf", b"%PDF"), ("csv", b"DAFFODIL")):
        export = client.get(f"/api/reports/accreditation/{kind}", headers=q)
        assert export.status_code == 200 and export.content.startswith(start), export.text[:300]
    print("9. Reports (summary, PDF, CSV): OK")
    print("\nALL PLATFORM FEATURE TESTS PASSED")


if __name__ == "__main__":
    with TestClient(app) as client:
        run(client)
