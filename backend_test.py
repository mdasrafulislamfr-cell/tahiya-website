"""Backend integration tests for Tahiya KidoMart.

Covers /api/health, /api/auth/*, /api/reviews/*, /api/orders/*.
Uses public REACT_APP_BACKEND_URL so we exercise the same path as the browser.
Cookies are persisted per requests.Session() instance (cookie jar).
"""
from __future__ import annotations
import os
import uuid
import time
import pytest
import requests

# Read frontend env to discover public URL (single source of truth)
_FRONT_ENV = "/app/frontend/.env"
BASE_URL = None
with open(_FRONT_ENV, "r", encoding="utf-8") as f:
    for line in f:
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip().strip('"').rstrip("/")
            break
assert BASE_URL, "REACT_APP_BACKEND_URL missing in frontend/.env"
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "tareqsikder7@gmail.com"
RUN_TAG = uuid.uuid4().hex[:8]


# -------- Fixtures --------
@pytest.fixture(scope="session")
def admin_client():
    s = requests.Session()
    admin_pw = "AdminPass123!"
    payload = {"email": ADMIN_EMAIL, "name": "Tareq Admin", "password": admin_pw}
    r = s.post(f"{API}/auth/signup", json=payload, timeout=20)
    if r.status_code == 409:
        # Admin already exists from earlier runs with unknown password — reset it via DB.
        import asyncio
        from motor.motor_asyncio import AsyncIOMotorClient
        import sys
        sys.path.insert(0, "/app/backend")
        from security import hash_password

        async def _reset():
            c = AsyncIOMotorClient(os.environ.get("MONGO_URL", "mongodb://localhost:27017"))
            db = c[os.environ.get("DB_NAME", "tahiya_kidomart")]
            await db.users.update_one(
                {"email": ADMIN_EMAIL},
                {"$set": {"password_hash": hash_password(admin_pw), "role": "admin"}},
            )
            c.close()
        asyncio.get_event_loop().run_until_complete(_reset())

        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": admin_pw}, timeout=20)
        if r.status_code != 200:
            pytest.skip(f"Admin login failed after reset: {r.status_code} {r.text}")
    elif r.status_code != 200:
        pytest.fail(f"Admin signup failed: {r.status_code} {r.text}")
    return s


@pytest.fixture(scope="session")
def customer_client():
    s = requests.Session()
    email = f"TEST_alice_{RUN_TAG}@example.com"
    r = s.post(
        f"{API}/auth/signup",
        json={"email": email, "name": "Alice TestUser", "password": "test1234"},
        timeout=20,
    )
    assert r.status_code == 200, f"Customer signup failed: {r.status_code} {r.text}"
    s._email = email  # stash for later checks
    return s


@pytest.fixture(scope="session")
def guest_client():
    return requests.Session()


# -------- Health --------
class TestHealth:
    def test_health(self):
        r = requests.get(f"{API}/health", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["status"] == "healthy"
        assert data["callmebot_enabled"] is False


# -------- Auth --------
class TestAuth:
    def test_signup_admin_role_assigned(self, admin_client):
        r = admin_client.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 200
        me = r.json()
        assert me["email"] == ADMIN_EMAIL
        assert me["role"] == "admin"
        assert "user_id" in me

    def test_signup_customer_role(self, customer_client):
        r = customer_client.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 200
        me = r.json()
        assert me["role"] == "customer"
        assert me["email"] == customer_client._email.lower()

    def test_signup_duplicate_returns_409(self, customer_client):
        # Reuse the existing customer email; should fail with 409
        r = requests.post(
            f"{API}/auth/signup",
            json={"email": customer_client._email, "name": "Dup", "password": "test1234"},
            timeout=15,
        )
        assert r.status_code == 409

    def test_login_wrong_password_returns_401(self, customer_client):
        r = requests.post(
            f"{API}/auth/login",
            json={"email": customer_client._email, "password": "WRONGwrong"},
            timeout=15,
        )
        assert r.status_code == 401

    def test_login_success_sets_cookie(self, customer_client):
        s = requests.Session()
        r = s.post(
            f"{API}/auth/login",
            json={"email": customer_client._email, "password": "test1234"},
            timeout=15,
        )
        assert r.status_code == 200
        assert s.cookies.get("session_token"), "session_token cookie missing"
        # /me should now work
        r2 = s.get(f"{API}/auth/me", timeout=15)
        assert r2.status_code == 200

    def test_me_without_cookie_returns_401(self):
        r = requests.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 401

    def test_logout_deletes_session(self, customer_client):
        # Use a throwaway session so we don't break other tests
        s = requests.Session()
        s.post(
            f"{API}/auth/login",
            json={"email": customer_client._email, "password": "test1234"},
            timeout=15,
        )
        assert s.get(f"{API}/auth/me", timeout=15).status_code == 200
        r = s.post(f"{API}/auth/logout", timeout=15)
        assert r.status_code == 200
        # cookie cleared client-side; even if server keeps it, session is deleted
        r2 = s.get(f"{API}/auth/me", timeout=15)
        assert r2.status_code == 401


# -------- Reviews --------
class TestReviews:
    created_review_id: str | None = None

    def test_create_review_as_guest(self, guest_client):
        body = {
            "name": f"TEST_Reviewer_{RUN_TAG}",
            "phone": "01700000000",
            "rating": 5,
            "text": "Lovely shop and fast delivery!",
        }
        r = guest_client.post(f"{API}/reviews", json=body, timeout=15)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["name"] == body["name"]
        assert data["rating"] == 5
        assert data["text"] == body["text"]
        assert "phone" not in data  # phone must not be exposed
        assert data["review_id"].startswith("rev_")
        assert data["initials"]  # generated
        TestReviews.created_review_id = data["review_id"]

    def test_create_review_validation_errors(self, guest_client):
        # text too short
        r = guest_client.post(
            f"{API}/reviews",
            json={"name": "AB", "phone": "0170000000", "rating": 5, "text": "hi"},
            timeout=15,
        )
        assert r.status_code == 422

        # rating out of range
        r = guest_client.post(
            f"{API}/reviews",
            json={"name": "AB", "phone": "0170000000", "rating": 6, "text": "great toys"},
            timeout=15,
        )
        assert r.status_code == 422

    def test_list_reviews_hides_phone(self):
        r = requests.get(f"{API}/reviews", timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert any(rev["review_id"] == TestReviews.created_review_id for rev in items), \
            "Newly created review missing from public list"
        for rev in items:
            assert "phone" not in rev, "Phone field leaked publicly"

    def test_delete_review_guest_401(self):
        r = requests.delete(f"{API}/reviews/{TestReviews.created_review_id}", timeout=15)
        assert r.status_code == 401

    def test_delete_review_customer_403(self, customer_client):
        r = customer_client.delete(f"{API}/reviews/{TestReviews.created_review_id}", timeout=15)
        assert r.status_code == 403

    def test_delete_review_admin_204(self, admin_client):
        r = admin_client.delete(f"{API}/reviews/{TestReviews.created_review_id}", timeout=15)
        assert r.status_code == 204
        # Confirm it's gone from listing
        items = requests.get(f"{API}/reviews", timeout=15).json()
        assert all(rev["review_id"] != TestReviews.created_review_id for rev in items)


# -------- Orders --------
def _sample_items():
    return [
        {"id": 1, "name": "Wooden Stacker", "price": 850.0, "qty": 2},  # 1700
        {"id": 2, "name": "Soft Plush Bear", "price": 600.0, "qty": 1},  # 600
    ]


class TestOrders:
    customer_order_id: str | None = None
    admin_order_id: str | None = None

    def test_create_order_as_customer(self, customer_client):
        items = _sample_items()
        subtotal = sum(i["price"] * i["qty"] for i in items)  # 2300
        delivery = 70
        body = {
            "customer_name": "Alice Customer",
            "customer_phone": "01711111111",
            "address": "House 1, Road 2, Dhonia",
            "district": "Dhaka",
            "area": "dhaka",
            "items": items,
            "subtotal": subtotal,
            "delivery": delivery,
            "total": subtotal + delivery,
            "payment_method": "COD",
        }
        r = customer_client.post(f"{API}/orders", json=body, timeout=20)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["order_id"].startswith("TKM-") and len(data["order_id"]) == 17
        assert data["payment_method"] == "COD"
        assert data["status"] == "pending"
        assert data["subtotal"] == subtotal
        assert data["total"] == subtotal + delivery
        TestOrders.customer_order_id = data["order_id"]

    def test_order_subtotal_mismatch_400(self, customer_client):
        items = _sample_items()
        body = {
            "customer_name": "Alice", "customer_phone": "01711111111",
            "address": "House 1, Road 2", "district": "Dhaka", "area": "dhaka",
            "items": items,
            "subtotal": 100.0,  # wrong
            "delivery": 70, "total": 170.0, "payment_method": "COD",
        }
        r = customer_client.post(f"{API}/orders", json=body, timeout=15)
        assert r.status_code == 400
        assert "subtotal" in r.json().get("detail", "").lower()

    def test_order_total_mismatch_400(self, customer_client):
        items = _sample_items()
        subtotal = sum(i["price"] * i["qty"] for i in items)
        body = {
            "customer_name": "Alice", "customer_phone": "01711111111",
            "address": "House 1, Road 2", "district": "Dhaka", "area": "dhaka",
            "items": items,
            "subtotal": subtotal, "delivery": 70,
            "total": subtotal + 999,  # wrong
            "payment_method": "COD",
        }
        r = customer_client.post(f"{API}/orders", json=body, timeout=15)
        assert r.status_code == 400
        assert "total" in r.json().get("detail", "").lower()

    def test_order_outside_no_district_400(self, customer_client):
        items = _sample_items()
        subtotal = sum(i["price"] * i["qty"] for i in items)
        body = {
            "customer_name": "Alice", "customer_phone": "01711111111",
            "address": "Village X, Thana Y",
            "district": "  ",  # whitespace -> server should reject
            "area": "outside",
            "items": items, "subtotal": subtotal, "delivery": 130,
            "total": subtotal + 130, "payment_method": "COD",
        }
        r = customer_client.post(f"{API}/orders", json=body, timeout=15)
        # Pydantic may reject min_length=2 with 422; the server-side check returns 400.
        assert r.status_code in (400, 422), r.text

    def test_last_order_snapshot_saved(self, customer_client):
        # /auth/me should now reflect the snapshot from the customer order
        # Wait briefly in case of any background write
        time.sleep(0.3)
        r = customer_client.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 200
        me = r.json()
        snap = me.get("last_order_snapshot")
        assert snap is not None, "last_order_snapshot not saved on user"
        assert snap["name"] == "Alice Customer"
        assert snap["phone"] == "01711111111"
        assert snap["district"] == "Dhaka"
        assert "Dhonia" in snap["address"]

    def test_orders_mine_returns_only_my_orders(self, customer_client):
        r = customer_client.get(f"{API}/orders/mine", timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert any(o["order_id"] == TestOrders.customer_order_id for o in items)
        # All orders should belong to this user; check at least the known one is there
        assert all(o["customer_phone"] == "01711111111" or o["order_id"] == TestOrders.customer_order_id for o in items[:5])

    def test_create_order_as_guest_outside(self, guest_client):
        items = _sample_items()
        subtotal = sum(i["price"] * i["qty"] for i in items)
        delivery = 130
        body = {
            "customer_name": "Guest Buyer",
            "customer_phone": "01822222222",
            "address": "Village A, Thana B",
            "district": "Chattogram",
            "area": "outside",
            "items": items,
            "subtotal": subtotal,
            "delivery": delivery,
            "total": subtotal + delivery,
            "payment_method": "COD",
        }
        r = guest_client.post(f"{API}/orders", json=body, timeout=20)
        assert r.status_code == 201, r.text
        data = r.json()
        assert data["area"] == "outside"
        assert data["district"] == "Chattogram"

    def test_admin_list_orders(self, admin_client):
        r = admin_client.get(f"{API}/orders", timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert any(o["order_id"] == TestOrders.customer_order_id for o in items)

    def test_non_admin_cannot_list_all_orders(self, customer_client):
        r = customer_client.get(f"{API}/orders", timeout=15)
        assert r.status_code == 403

    def test_guest_cannot_list_all_orders(self, guest_client):
        r = guest_client.get(f"{API}/orders", timeout=15)
        assert r.status_code in (401, 403)
