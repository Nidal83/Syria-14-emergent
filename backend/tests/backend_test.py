"""SYRIA14 backend API tests."""
import os, uuid, pytest, requests
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://syria14-realestate.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'test_database')

mc = MongoClient(MONGO_URL)
db = mc[DB_NAME]


def _seed_user(role="user", email=None):
    uid = f"user_test_{uuid.uuid4().hex[:8]}"
    tok = f"test_session_{uuid.uuid4().hex[:16]}"
    email = email or f"{uid}@syria14.test"
    db.users.insert_one({"user_id": uid, "email": email, "name": f"Test {role}",
                         "role": role, "status": "active",
                         "created_at": datetime.now(timezone.utc).isoformat()})
    db.user_sessions.insert_one({"user_id": uid, "session_token": tok,
                                 "expires_at": (datetime.now(timezone.utc)+timedelta(days=7)).isoformat(),
                                 "created_at": datetime.now(timezone.utc).isoformat()})
    return uid, tok


@pytest.fixture(scope="module")
def admin():
    uid, tok = _seed_user("admin")
    yield {"uid": uid, "tok": tok, "h": {"Authorization": f"Bearer {tok}"}}


@pytest.fixture(scope="module")
def user():
    uid, tok = _seed_user("user")
    yield {"uid": uid, "tok": tok, "h": {"Authorization": f"Bearer {tok}"}}


@pytest.fixture(scope="module")
def office_user():
    uid, tok = _seed_user("user")
    yield {"uid": uid, "tok": tok, "h": {"Authorization": f"Bearer {tok}"}}


# -------- Health & Public --------
def test_root():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("service") == "SYRIA14"


def test_stats_public():
    r = requests.get(f"{API}/stats/public")
    assert r.status_code == 200
    d = r.json()
    for k in ["properties", "offices", "cities", "happy_clients"]:
        assert k in d


def test_properties_list_with_filters():
    r = requests.get(f"{API}/properties", params={"purpose": "sale", "min_price": 0, "max_price": 9999999,
                                                  "bedrooms": 0, "sort": "newest"})
    assert r.status_code == 200
    d = r.json()
    assert "items" in d and "total" in d


def test_offices_list_only_approved():
    r = requests.get(f"{API}/offices")
    assert r.status_code == 200
    for o in r.json()["items"]:
        assert o["status"] == "approved"


# -------- Auth --------
def test_auth_me_unauth():
    r = requests.get(f"{API}/auth/me")
    assert r.status_code == 401


def test_auth_me_with_token(admin):
    r = requests.get(f"{API}/auth/me", headers=admin["h"])
    assert r.status_code == 200
    d = r.json()
    assert d["user"]["user_id"] == admin["uid"]
    assert d["user"]["role"] == "admin"
    # ensure no _id field
    assert "_id" not in d["user"]


def test_auth_session_missing_sid():
    r = requests.post(f"{API}/auth/session", json={})
    assert r.status_code == 400


# -------- Office register & approval flow --------
def test_office_register_requires_auth():
    r = requests.post(f"{API}/offices/register", json={"name": "X"})
    assert r.status_code == 401


def test_office_register_promotes_role(office_user):
    payload = {"name": "TEST_Office", "phone": "+963111", "governorate": "Damascus",
               "city": "Damascus", "description": "TEST"}
    r = requests.post(f"{API}/offices/register", headers=office_user["h"], json=payload)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["status"] == "pending"
    office_user["office_id"] = d["office_id"]
    me = requests.get(f"{API}/auth/me", headers=office_user["h"]).json()
    assert me["user"]["role"] == "office"
    # admin notif created
    n = db.notifications.find_one({"office_id": d["office_id"], "audience": "admin"})
    assert n is not None


def test_property_create_pending_office_403(office_user):
    if "office_id" not in office_user:
        pytest.skip("need office registered")
    payload = {"title": "TEST_Pending", "property_type": "apartment", "purpose": "sale",
               "price": 50000, "governorate": "Damascus"}
    r = requests.post(f"{API}/properties", headers=office_user["h"], json=payload)
    assert r.status_code == 403


def test_admin_approve_office(admin, office_user):
    if "office_id" not in office_user:
        pytest.skip()
    r = requests.post(f"{API}/admin/offices/{office_user['office_id']}/approve", headers=admin["h"])
    assert r.status_code == 200
    o = db.offices.find_one({"office_id": office_user["office_id"]})
    assert o["status"] == "approved"


def test_property_crud(admin, office_user):
    if "office_id" not in office_user:
        pytest.skip()
    payload = {"title": "TEST_Prop", "property_type": "apartment", "purpose": "sale",
               "price": 75000, "governorate": "Damascus", "bedrooms": 2, "bathrooms": 1, "size": 100}
    r = requests.post(f"{API}/properties", headers=office_user["h"], json=payload)
    assert r.status_code == 200, r.text
    p = r.json()
    pid = p["property_id"]
    assert "_id" not in p

    # GET single increments views & has office
    g = requests.get(f"{API}/properties/{pid}").json()
    assert g["property_id"] == pid
    assert g["office"] is not None
    assert "_id" not in g and "_id" not in g["office"]

    # Update
    payload["title"] = "TEST_Prop_Updated"
    u = requests.put(f"{API}/properties/{pid}", headers=office_user["h"], json=payload)
    assert u.status_code == 200
    assert u.json()["title"] == "TEST_Prop_Updated"

    office_user["property_id"] = pid


def test_offices_get_single(office_user):
    if "office_id" not in office_user: pytest.skip()
    r = requests.get(f"{API}/offices/{office_user['office_id']}")
    assert r.status_code == 200
    assert "_id" not in r.json()


# -------- Favorites --------
def test_favorites_flow(user, office_user):
    if "property_id" not in office_user: pytest.skip()
    pid = office_user["property_id"]
    a = requests.post(f"{API}/favorites/{pid}", headers=user["h"])
    assert a.status_code == 200
    g = requests.get(f"{API}/favorites", headers=user["h"])
    assert g.status_code == 200
    assert any(p["property_id"] == pid for p in g.json()["items"])
    d = requests.delete(f"{API}/favorites/{pid}", headers=user["h"])
    assert d.status_code == 200


# -------- Inquiries --------
def test_inquiry_and_office_view(user, office_user):
    if "office_id" not in office_user: pytest.skip()
    payload = {"office_id": office_user["office_id"], "property_id": office_user.get("property_id"),
               "name": "TEST_Inq", "phone": "+963000", "message": "Interested"}
    r = requests.post(f"{API}/inquiries", headers=user["h"], json=payload)
    assert r.status_code == 200
    inq_id = r.json()["inquiry_id"]
    # office side
    o = requests.get(f"{API}/inquiries/office", headers=office_user["h"])
    assert o.status_code == 200
    assert any(i["inquiry_id"] == inq_id for i in o.json()["items"])
    # office owner notification
    n = db.notifications.find_one({"inquiry_id": inq_id})
    assert n is not None


# -------- Notifications --------
def test_notifications(office_user):
    r = requests.get(f"{API}/notifications", headers=office_user["h"])
    assert r.status_code == 200
    assert "items" in r.json()


# -------- Admin --------
def test_admin_stats_requires_admin(user):
    r = requests.get(f"{API}/admin/stats", headers=user["h"])
    assert r.status_code == 403


def test_admin_stats(admin):
    r = requests.get(f"{API}/admin/stats", headers=admin["h"])
    assert r.status_code == 200
    for k in ["users", "offices_total", "properties", "inquiries"]:
        assert k in r.json()


def test_admin_offices_pending(admin):
    r = requests.get(f"{API}/admin/offices", params={"status": "pending"}, headers=admin["h"])
    assert r.status_code == 200


def test_admin_reject_and_suspend(admin):
    uid, tok = _seed_user("user")
    h = {"Authorization": f"Bearer {tok}"}
    rr = requests.post(f"{API}/offices/register", headers=h, json={"name": "TEST_Rej"})
    oid = rr.json()["office_id"]
    r = requests.post(f"{API}/admin/offices/{oid}/reject", headers=admin["h"], json={"reason": "incomplete"})
    assert r.status_code == 200
    assert db.offices.find_one({"office_id": oid})["status"] == "rejected"
    r2 = requests.post(f"{API}/admin/offices/{oid}/suspend", headers=admin["h"])
    assert r2.status_code == 200


def test_admin_ban_user(admin):
    uid, tok = _seed_user("user")
    r = requests.post(f"{API}/admin/users/{uid}/ban", headers=admin["h"])
    assert r.status_code == 200
    u = db.users.find_one({"user_id": uid})
    assert u["status"] == "banned"
    # session removed
    assert db.user_sessions.find_one({"user_id": uid}) is None


# -------- Property delete (last) --------
def test_property_delete(office_user):
    if "property_id" not in office_user: pytest.skip()
    r = requests.delete(f"{API}/properties/{office_user['property_id']}", headers=office_user["h"])
    assert r.status_code == 200
    g = requests.get(f"{API}/properties/{office_user['property_id']}")
    assert g.status_code == 404
