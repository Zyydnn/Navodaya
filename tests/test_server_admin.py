import pytest

from auth import get_password_hash
from seed_data import company_info_seed

pytestmark = pytest.mark.asyncio

PROTECTED_ENDPOINTS = [
    ("put", "/api/admin/company"),
    ("post", "/api/admin/services"),
    ("put", "/api/admin/services/svc-1"),
    ("delete", "/api/admin/services/svc-1"),
    ("post", "/api/admin/projects"),
    ("put", "/api/admin/projects/prj-1"),
    ("delete", "/api/admin/projects/prj-1"),
    ("get", "/api/admin/messages"),
    ("delete", "/api/admin/messages/msg-1"),
]


@pytest.fixture
async def admin_user(db):
    await db.admin_users.insert_one(
        {"username": "admin", "hashedPassword": get_password_hash("admin")}
    )


@pytest.mark.parametrize("method,path", PROTECTED_ENDPOINTS)
async def test_admin_endpoints_require_authentication(client, method, path):
    response = await client.request(method, path, json={})
    assert response.status_code == 403


@pytest.mark.parametrize("method,path", PROTECTED_ENDPOINTS)
async def test_admin_endpoints_reject_invalid_token(client, method, path):
    response = await client.request(
        method, path, json={}, headers={"Authorization": "Bearer nonsense"}
    )
    assert response.status_code == 401


async def test_login_returns_bearer_token(client, admin_user):
    response = await client.post(
        "/api/admin/login", json={"username": "admin", "password": "admin"}
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]


async def test_login_rejects_wrong_password(client, admin_user):
    response = await client.post(
        "/api/admin/login", json={"username": "admin", "password": "nope"}
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect username or password"


async def test_login_rejects_unknown_user(client):
    response = await client.post(
        "/api/admin/login", json={"username": "ghost", "password": "admin"}
    )
    assert response.status_code == 401


async def test_update_company_applies_only_provided_fields(client, db, auth_headers):
    await db.company_info.insert_one(dict(company_info_seed))

    response = await client.put(
        "/api/admin/company", json={"phone": "0800"}, headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["phone"] == "0800"
    assert response.json()["name"] == company_info_seed["name"]


async def test_update_company_rejects_empty_payload(client, db, auth_headers):
    await db.company_info.insert_one(dict(company_info_seed))

    response = await client.put("/api/admin/company", json={}, headers=auth_headers)

    assert response.status_code == 400
    assert response.json()["detail"] == "No data to update"


async def test_update_company_returns_404_when_missing(client, auth_headers):
    response = await client.put(
        "/api/admin/company", json={"phone": "0800"}, headers=auth_headers
    )
    assert response.status_code == 404


async def test_create_service_persists_generated_id(
    client, db, auth_headers, service_payload
):
    response = await client.post(
        "/api/admin/services", json=service_payload, headers=auth_headers
    )

    assert response.status_code == 200
    service_id = response.json()["id"]
    assert await db.services.find_one({"id": service_id})


async def test_update_service_changes_fields(client, db, auth_headers, service_payload):
    await db.services.insert_one({"id": "svc-1", **service_payload})

    response = await client.put(
        "/api/admin/services/svc-1",
        json={"description": "Updated"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["description"] == "Updated"
    assert response.json()["category"] == service_payload["category"]


async def test_update_service_rejects_empty_payload(client, auth_headers):
    response = await client.put(
        "/api/admin/services/svc-1", json={}, headers=auth_headers
    )
    assert response.status_code == 400


async def test_update_service_returns_404_for_unknown_id(client, auth_headers):
    response = await client.put(
        "/api/admin/services/missing", json={"icon": "x"}, headers=auth_headers
    )
    assert response.status_code == 404


async def test_delete_service_removes_document(
    client, db, auth_headers, service_payload
):
    await db.services.insert_one({"id": "svc-1", **service_payload})

    response = await client.delete("/api/admin/services/svc-1", headers=auth_headers)

    assert response.status_code == 200
    assert await db.services.find_one({"id": "svc-1"}) is None


async def test_delete_service_returns_404_for_unknown_id(client, auth_headers):
    response = await client.delete("/api/admin/services/missing", headers=auth_headers)
    assert response.status_code == 404


async def test_create_project_persists_generated_id(
    client, db, auth_headers, project_payload
):
    response = await client.post(
        "/api/admin/projects", json=project_payload, headers=auth_headers
    )

    assert response.status_code == 200
    assert await db.projects.find_one({"id": response.json()["id"]})


async def test_update_project_changes_fields(client, db, auth_headers, project_payload):
    await db.projects.insert_one({"id": "prj-1", **project_payload})

    response = await client.put(
        "/api/admin/projects/prj-1", json={"year": "2025"}, headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["year"] == "2025"
    assert response.json()["title"] == project_payload["title"]


async def test_update_project_rejects_empty_payload(client, auth_headers):
    response = await client.put(
        "/api/admin/projects/prj-1", json={}, headers=auth_headers
    )
    assert response.status_code == 400


async def test_update_project_returns_404_for_unknown_id(client, auth_headers):
    response = await client.put(
        "/api/admin/projects/missing", json={"year": "2025"}, headers=auth_headers
    )
    assert response.status_code == 404


async def test_delete_project_removes_document(
    client, db, auth_headers, project_payload
):
    await db.projects.insert_one({"id": "prj-1", **project_payload})

    response = await client.delete("/api/admin/projects/prj-1", headers=auth_headers)

    assert response.status_code == 200
    assert await db.projects.find_one({"id": "prj-1"}) is None


async def test_delete_project_returns_404_for_unknown_id(client, auth_headers):
    response = await client.delete("/api/admin/projects/missing", headers=auth_headers)
    assert response.status_code == 404


async def test_get_messages_returns_newest_first(client, auth_headers):
    for text in ["first", "second"]:
        await client.post(
            "/api/contact",
            json={"name": "Ada", "email": "ada@example.com", "message": text},
        )

    response = await client.get("/api/admin/messages", headers=auth_headers)

    assert response.status_code == 200
    assert [m["message"] for m in response.json()] == ["second", "first"]


async def test_delete_message_removes_document(client, db, auth_headers):
    created = await client.post(
        "/api/contact",
        json={"name": "Ada", "email": "ada@example.com", "message": "Hello"},
    )
    message_id = created.json()["id"]

    response = await client.delete(
        f"/api/admin/messages/{message_id}", headers=auth_headers
    )

    assert response.status_code == 200
    assert await db.contact_messages.find_one({"id": message_id}) is None


async def test_delete_message_returns_404_for_unknown_id(client, auth_headers):
    response = await client.delete("/api/admin/messages/missing", headers=auth_headers)
    assert response.status_code == 404
