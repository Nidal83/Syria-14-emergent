from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, httpx
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("syria14")

ADMIN_EMAILS = [e.strip().lower() for e in os.environ.get('ADMIN_EMAILS', '').split(',') if e.strip()]

# ---------------- Models ----------------
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "user"  # user | office | admin
    status: str = "active"  # active | banned
    phone: Optional[str] = None
    created_at: datetime

class Office(BaseModel):
    model_config = ConfigDict(extra="ignore")
    office_id: str
    owner_user_id: str
    name: str
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    city: Optional[str] = None
    governorate: Optional[str] = None
    address: Optional[str] = None
    description: Optional[str] = None
    license_files: List[str] = []
    status: str = "pending"  # pending | approved | rejected | suspended
    rejection_reason: Optional[str] = None
    created_at: datetime

class Property(BaseModel):
    model_config = ConfigDict(extra="ignore")
    property_id: str
    office_id: str
    title: str
    description: Optional[str] = ""
    property_type: str
    purpose: str  # sale | rent
    price: float
    currency: str = "USD"
    governorate: str
    city: Optional[str] = ""
    area: Optional[str] = ""
    bedrooms: int = 0
    bathrooms: int = 0
    floor: Optional[int] = 0
    size: float = 0
    furnished: bool = False
    parking: bool = False
    balcony: bool = False
    garden: bool = False
    pool: bool = False
    status: str = "available"  # available | sold | rented
    featured: bool = False
    coordinates: Optional[Dict[str, float]] = None
    map_link: Optional[str] = None
    images: List[str] = []
    video: Optional[str] = None
    views: int = 0
    created_at: datetime

# ---------------- Auth ----------------
async def get_current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get("session_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    exp = sess.get("expires_at")
    if isinstance(exp, str):
        exp = datetime.fromisoformat(exp)
    if exp and exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp and exp < datetime.now(timezone.utc):
        return None
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    return user

async def require_user(request: Request) -> dict:
    u = await get_current_user(request)
    if not u:
        raise HTTPException(401, "Unauthenticated")
    return u

async def require_office(request: Request) -> dict:
    u = await require_user(request)
    if u.get("role") not in ("office", "admin"):
        raise HTTPException(403, "Office role required")
    office = await db.offices.find_one({"owner_user_id": u["user_id"]}, {"_id": 0})
    if not office and u.get("role") != "admin":
        raise HTTPException(403, "No office profile")
    return {"user": u, "office": office}

async def require_admin(request: Request) -> dict:
    u = await require_user(request)
    if u.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return u

@api.post("/auth/session")
async def auth_session(request: Request, response: Response):
    body = await request.json()
    sid = body.get("session_id")
    if not sid:
        raise HTTPException(400, "session_id required")
    async with httpx.AsyncClient(timeout=15) as cx:
        r = await cx.get("https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                         headers={"X-Session-ID": sid})
    if r.status_code != 200:
        raise HTTPException(401, "Invalid session")
    data = r.json()
    email = data["email"].lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        role = existing.get("role", "user")
        # auto-promote first admin or matching admin email
        if email in ADMIN_EMAILS and role != "admin":
            await db.users.update_one({"user_id": user_id}, {"$set": {"role": "admin"}})
            role = "admin"
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        # First registered user becomes admin automatically
        total = await db.users.count_documents({})
        role = "admin" if (total == 0 or email in ADMIN_EMAILS) else "user"
        await db.users.insert_one({
            "user_id": user_id, "email": email, "name": data.get("name", email),
            "picture": data.get("picture"), "role": role, "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    token = data["session_token"]
    expires = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.update_one(
        {"session_token": token},
        {"$set": {"user_id": user_id, "session_token": token, "expires_at": expires.isoformat(),
                  "created_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    response.set_cookie("session_token", token, httponly=True, secure=True, samesite="none",
                        max_age=7*24*3600, path="/")
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": user, "session_token": token}

@api.get("/auth/me")
async def auth_me(request: Request):
    u = await get_current_user(request)
    if not u:
        raise HTTPException(401, "Unauthenticated")
    office = None
    if u.get("role") in ("office", "admin"):
        office = await db.offices.find_one({"owner_user_id": u["user_id"]}, {"_id": 0})
    return {"user": u, "office": office}

@api.post("/auth/logout")
async def auth_logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}

# ---------------- Office ----------------
class OfficeRegister(BaseModel):
    name: str
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    city: Optional[str] = None
    governorate: Optional[str] = None
    address: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    license_files: List[str] = []

@api.post("/offices/register")
async def office_register(payload: OfficeRegister, request: Request):
    u = await require_user(request)
    existing = await db.offices.find_one({"owner_user_id": u["user_id"]}, {"_id": 0})
    if existing:
        raise HTTPException(400, "Office already registered")
    office_id = f"off_{uuid.uuid4().hex[:12]}"
    doc = {
        "office_id": office_id, "owner_user_id": u["user_id"],
        **payload.model_dump(),
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.offices.insert_one(doc)
    await db.users.update_one({"user_id": u["user_id"]}, {"$set": {"role": "office"}})
    await db.notifications.insert_one({
        "notification_id": f"ntf_{uuid.uuid4().hex[:10]}", "audience": "admin",
        "type": "new_office", "message": f"New office '{payload.name}' awaiting approval",
        "office_id": office_id, "read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"office_id": office_id, "status": "pending"}

@api.get("/offices")
async def offices_list(q: Optional[str] = None, governorate: Optional[str] = None, limit: int = 50):
    flt = {"status": "approved"}
    if q:
        flt["name"] = {"$regex": q, "$options": "i"}
    if governorate:
        flt["governorate"] = governorate
    docs = await db.offices.find(flt, {"_id": 0}).limit(limit).to_list(limit)
    return {"items": docs}

@api.get("/offices/me")
async def office_me(request: Request):
    u = await require_user(request)
    office = await db.offices.find_one({"owner_user_id": u["user_id"]}, {"_id": 0})
    if not office:
        raise HTTPException(404, "No office")
    return office

@api.get("/offices/{office_id}")
async def office_get(office_id: str):
    o = await db.offices.find_one({"office_id": office_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Not found")
    return o

@api.put("/offices/me")
async def office_update(payload: OfficeRegister, request: Request):
    u = await require_user(request)
    await db.offices.update_one({"owner_user_id": u["user_id"]}, {"$set": payload.model_dump()})
    o = await db.offices.find_one({"owner_user_id": u["user_id"]}, {"_id": 0})
    return o

# ---------------- Properties ----------------
class PropertyIn(BaseModel):
    title: str
    description: Optional[str] = ""
    property_type: str
    purpose: str
    price: float
    currency: str = "USD"
    governorate: str
    city: Optional[str] = ""
    area: Optional[str] = ""
    bedrooms: int = 0
    bathrooms: int = 0
    floor: Optional[int] = 0
    size: float = 0
    furnished: bool = False
    parking: bool = False
    balcony: bool = False
    garden: bool = False
    pool: bool = False
    status: str = "available"
    featured: bool = False
    coordinates: Optional[Dict[str, float]] = None
    map_link: Optional[str] = None
    images: List[str] = []
    video: Optional[str] = None

@api.get("/properties")
async def properties_list(
    q: Optional[str] = None,
    property_type: Optional[str] = None,
    purpose: Optional[str] = None,
    governorate: Optional[str] = None,
    city: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_size: Optional[float] = None,
    max_size: Optional[float] = None,
    bedrooms: Optional[int] = None,
    bathrooms: Optional[int] = None,
    floor: Optional[int] = None,
    furnished: Optional[bool] = None,
    featured: Optional[bool] = None,
    office_id: Optional[str] = None,
    sort: str = "newest",
    limit: int = 24,
    skip: int = 0,
):
    flt: Dict[str, Any] = {"status": {"$ne": "draft"}}
    if q: flt["title"] = {"$regex": q, "$options": "i"}
    if property_type: flt["property_type"] = property_type
    if purpose: flt["purpose"] = purpose
    if governorate: flt["governorate"] = governorate
    if city: flt["city"] = {"$regex": city, "$options": "i"}
    if bedrooms is not None: flt["bedrooms"] = {"$gte": bedrooms}
    if bathrooms is not None: flt["bathrooms"] = {"$gte": bathrooms}
    if floor is not None: flt["floor"] = floor
    if furnished is not None: flt["furnished"] = furnished
    if featured is not None: flt["featured"] = featured
    if office_id: flt["office_id"] = office_id
    price_q = {}
    if min_price is not None: price_q["$gte"] = min_price
    if max_price is not None: price_q["$lte"] = max_price
    if price_q: flt["price"] = price_q
    size_q = {}
    if min_size is not None: size_q["$gte"] = min_size
    if max_size is not None: size_q["$lte"] = max_size
    if size_q: flt["size"] = size_q

    sort_map = {"newest": [("created_at", -1)], "price_low": [("price", 1)],
                "price_high": [("price", -1)], "featured": [("featured", -1), ("created_at", -1)]}
    cursor = db.properties.find(flt, {"_id": 0}).sort(sort_map.get(sort, sort_map["newest"])).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.properties.count_documents(flt)
    # Attach office info
    office_ids = list({i["office_id"] for i in items})
    offices = {o["office_id"]: o async for o in db.offices.find({"office_id": {"$in": office_ids}}, {"_id": 0})}
    for it in items:
        it["office"] = offices.get(it["office_id"])
    return {"items": items, "total": total}

@api.get("/properties/{property_id}")
async def property_get(property_id: str, request: Request):
    p = await db.properties.find_one({"property_id": property_id}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Not found")
    await db.properties.update_one({"property_id": property_id}, {"$inc": {"views": 1}})
    p["views"] = p.get("views", 0) + 1
    p["office"] = await db.offices.find_one({"office_id": p["office_id"]}, {"_id": 0})
    return p

@api.post("/properties")
async def property_create(payload: PropertyIn, request: Request):
    ctx = await require_office(request)
    office = ctx["office"]
    if not office or office.get("status") != "approved":
        raise HTTPException(403, "Office not approved yet")
    pid = f"prop_{uuid.uuid4().hex[:12]}"
    doc = {
        "property_id": pid, "office_id": office["office_id"],
        **payload.model_dump(),
        "views": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.properties.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/properties/{property_id}")
async def property_update(property_id: str, payload: PropertyIn, request: Request):
    ctx = await require_office(request)
    p = await db.properties.find_one({"property_id": property_id}, {"_id": 0})
    if not p: raise HTTPException(404)
    if ctx["user"]["role"] != "admin" and p["office_id"] != ctx["office"]["office_id"]:
        raise HTTPException(403)
    await db.properties.update_one({"property_id": property_id}, {"$set": payload.model_dump()})
    return await db.properties.find_one({"property_id": property_id}, {"_id": 0})

@api.delete("/properties/{property_id}")
async def property_delete(property_id: str, request: Request):
    ctx = await require_office(request)
    p = await db.properties.find_one({"property_id": property_id}, {"_id": 0})
    if not p: raise HTTPException(404)
    if ctx["user"]["role"] != "admin" and p["office_id"] != ctx["office"]["office_id"]:
        raise HTTPException(403)
    await db.properties.delete_one({"property_id": property_id})
    return {"ok": True}

# ---------------- Favorites ----------------
@api.get("/favorites")
async def favorites_list(request: Request):
    u = await require_user(request)
    favs = await db.favorites.find({"user_id": u["user_id"]}, {"_id": 0}).to_list(500)
    ids = [f["property_id"] for f in favs]
    props = await db.properties.find({"property_id": {"$in": ids}}, {"_id": 0}).to_list(500)
    return {"items": props}

@api.post("/favorites/{property_id}")
async def fav_add(property_id: str, request: Request):
    u = await require_user(request)
    await db.favorites.update_one(
        {"user_id": u["user_id"], "property_id": property_id},
        {"$set": {"user_id": u["user_id"], "property_id": property_id,
                  "created_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True)
    return {"ok": True}

@api.delete("/favorites/{property_id}")
async def fav_del(property_id: str, request: Request):
    u = await require_user(request)
    await db.favorites.delete_one({"user_id": u["user_id"], "property_id": property_id})
    return {"ok": True}

# ---------------- Inquiries ----------------
class Inquiry(BaseModel):
    property_id: Optional[str] = None
    office_id: str
    name: str
    phone: str
    message: str

@api.post("/inquiries")
async def inquiry_create(payload: Inquiry, request: Request):
    u = await get_current_user(request)
    inq_id = f"inq_{uuid.uuid4().hex[:10]}"
    doc = {
        "inquiry_id": inq_id, "user_id": u["user_id"] if u else None,
        **payload.model_dump(), "read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.inquiries.insert_one(doc)
    office = await db.offices.find_one({"office_id": payload.office_id}, {"_id": 0})
    if office:
        await db.notifications.insert_one({
            "notification_id": f"ntf_{uuid.uuid4().hex[:10]}",
            "user_id": office["owner_user_id"], "type": "inquiry",
            "message": f"New inquiry from {payload.name}",
            "inquiry_id": inq_id, "read": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    return {"ok": True, "inquiry_id": inq_id}

@api.get("/inquiries/office")
async def inquiries_office(request: Request):
    ctx = await require_office(request)
    flt = {"office_id": ctx["office"]["office_id"]} if ctx["office"] else {}
    items = await db.inquiries.find(flt, {"_id": 0}).sort([("created_at", -1)]).to_list(200)
    return {"items": items}

# ---------------- Notifications ----------------
@api.get("/notifications")
async def notifs_list(request: Request):
    u = await require_user(request)
    flt = {"user_id": u["user_id"]}
    if u.get("role") == "admin":
        flt = {"$or": [{"user_id": u["user_id"]}, {"audience": "admin"}]}
    items = await db.notifications.find(flt, {"_id": 0}).sort([("created_at", -1)]).limit(50).to_list(50)
    return {"items": items}

@api.post("/notifications/{nid}/read")
async def notifs_read(nid: str, request: Request):
    await require_user(request)
    await db.notifications.update_one({"notification_id": nid}, {"$set": {"read": True}})
    return {"ok": True}

# ---------------- Admin ----------------
@api.get("/admin/offices")
async def admin_offices(request: Request, status: Optional[str] = None):
    await require_admin(request)
    flt = {"status": status} if status else {}
    items = await db.offices.find(flt, {"_id": 0}).sort([("created_at", -1)]).to_list(200)
    return {"items": items}

@api.post("/admin/offices/{office_id}/approve")
async def admin_office_approve(office_id: str, request: Request):
    await require_admin(request)
    await db.offices.update_one({"office_id": office_id}, {"$set": {"status": "approved"}})
    o = await db.offices.find_one({"office_id": office_id}, {"_id": 0})
    if o:
        await db.notifications.insert_one({
            "notification_id": f"ntf_{uuid.uuid4().hex[:10]}",
            "user_id": o["owner_user_id"], "type": "office_approved",
            "message": "Your office has been approved!", "read": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    return {"ok": True}

@api.post("/admin/offices/{office_id}/reject")
async def admin_office_reject(office_id: str, request: Request):
    await require_admin(request)
    body = await request.json()
    reason = body.get("reason", "")
    await db.offices.update_one({"office_id": office_id},
                                {"$set": {"status": "rejected", "rejection_reason": reason}})
    return {"ok": True}

@api.post("/admin/offices/{office_id}/suspend")
async def admin_office_suspend(office_id: str, request: Request):
    await require_admin(request)
    await db.offices.update_one({"office_id": office_id}, {"$set": {"status": "suspended"}})
    return {"ok": True}

@api.get("/admin/users")
async def admin_users(request: Request):
    await require_admin(request)
    items = await db.users.find({}, {"_id": 0}).sort([("created_at", -1)]).to_list(500)
    return {"items": items}

@api.post("/admin/users/{user_id}/ban")
async def admin_user_ban(user_id: str, request: Request):
    await require_admin(request)
    await db.users.update_one({"user_id": user_id}, {"$set": {"status": "banned"}})
    await db.user_sessions.delete_many({"user_id": user_id})
    return {"ok": True}

@api.get("/admin/stats")
async def admin_stats(request: Request):
    await require_admin(request)
    return {
        "users": await db.users.count_documents({}),
        "offices_total": await db.offices.count_documents({}),
        "offices_pending": await db.offices.count_documents({"status": "pending"}),
        "offices_approved": await db.offices.count_documents({"status": "approved"}),
        "properties": await db.properties.count_documents({}),
        "inquiries": await db.inquiries.count_documents({}),
    }

@api.get("/stats/public")
async def public_stats():
    return {
        "properties": await db.properties.count_documents({}),
        "offices": await db.offices.count_documents({"status": "approved"}),
        "cities": 14,
        "happy_clients": await db.users.count_documents({}) * 3 + 250,
    }

@api.get("/")
async def root():
    return {"service": "SYRIA14", "status": "ok"}

app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
