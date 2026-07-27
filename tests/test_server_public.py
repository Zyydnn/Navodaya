import pytest

from seed_data import company_info_seed, projects_seed, services_seed

pytestmark = pytest.mark.asyncio


async def test_root_returns_api_name(client):
    response = await client.get("/api/")
    assert response.status_code == 200
    assert response.json() == {"message": "PT Navodaya Multi Solusi API"}


async def test_get_company_returns_seeded_info_without_mongo_id(client, db):
    await db.company_info.insert_one(dict(company_info_seed))

    response = await client.get("/api/company")

    assert response.status_code == 200
    body = response.json()
    assert "_id" not in body
    assert body["name"] == company_info_seed["name"]


async def test_get_company_returns_404_when_missing(client):
    response = await client.get("/api/company")
    assert response.status_code == 404
    assert response.json()["detail"] == "Company info not found"


async def test_get_services_returns_empty_list_when_none(client):
    response = await client.get("/api/services")
    assert response.status_code == 200
    assert response.json() == []


async def test_get_services_returns_all(client, db):
    await db.services.insert_many([dict(s) for s in services_seed])

    response = await client.get("/api/services")

    assert response.status_code == 200
    assert len(response.json()) == len(services_seed)
    assert all("_id" not in service for service in response.json())


async def test_get_service_by_id(client, db, service_payload):
    await db.services.insert_one({"id": "svc-1", **service_payload})

    response = await client.get("/api/services/svc-1")

    assert response.status_code == 200
    assert response.json()["category"] == service_payload["category"]


async def test_get_service_returns_404_for_unknown_id(client):
    response = await client.get("/api/services/missing")
    assert response.status_code == 404
    assert response.json()["detail"] == "Service not found"


async def test_get_projects_returns_all(client, db):
    await db.projects.insert_many([dict(p) for p in projects_seed])

    response = await client.get("/api/projects")

    assert response.status_code == 200
    assert len(response.json()) == len(projects_seed)


async def test_get_project_by_id(client, db, project_payload):
    await db.projects.insert_one({"id": "prj-1", **project_payload})

    response = await client.get("/api/projects/prj-1")

    assert response.status_code == 200
    assert response.json()["title"] == project_payload["title"]


async def test_get_project_returns_404_for_unknown_id(client):
    response = await client.get("/api/projects/missing")
    assert response.status_code == 404
    assert response.json()["detail"] == "Project not found"


async def test_create_contact_message_persists_and_returns_message(client, db):
    payload = {"name": "Ada", "email": "ada@example.com", "message": "Hello"}

    response = await client.post("/api/contact", json=payload)

    assert response.status_code == 200
    body = response.json()
    assert body["isRead"] is False
    assert body["id"]
    stored = await db.contact_messages.find_one({"id": body["id"]})
    assert stored["message"] == "Hello"


async def test_create_contact_message_rejects_incomplete_payload(client):
    response = await client.post("/api/contact", json={"name": "Ada"})
    assert response.status_code == 422
