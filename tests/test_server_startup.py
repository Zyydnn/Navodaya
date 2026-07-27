import pytest

from auth import verify_password
from seed_data import projects_seed, services_seed

pytestmark = pytest.mark.asyncio


async def test_startup_seeds_empty_database(db):
    import server

    await server.startup_db()

    admin = await db.admin_users.find_one({"username": "admin"})
    assert verify_password("admin", admin["hashedPassword"])
    assert await db.company_info.find_one()
    assert await db.services.count_documents({}) == len(services_seed)
    assert await db.projects.count_documents({}) == len(projects_seed)


async def test_startup_is_idempotent(db):
    import server

    await server.startup_db()
    admin_before = await db.admin_users.find_one({"username": "admin"})

    await server.startup_db()

    assert await db.admin_users.count_documents({}) == 1
    assert await db.company_info.count_documents({}) == 1
    assert await db.services.count_documents({}) == len(services_seed)
    assert await db.projects.count_documents({}) == len(projects_seed)
    admin_after = await db.admin_users.find_one({"username": "admin"})
    assert admin_before["hashedPassword"] == admin_after["hashedPassword"]


async def test_shutdown_closes_mongo_client(monkeypatch):
    import server

    closed = []

    class FakeClient:
        def close(self):
            closed.append(True)

    monkeypatch.setattr(server, "client", FakeClient())

    await server.shutdown_db_client()

    assert closed == [True]


async def test_startup_logs_and_swallows_database_errors(db, monkeypatch, caplog):
    import server

    class BrokenCollection:
        async def find_one(self, *args, **kwargs):
            raise RuntimeError("connection refused")

    monkeypatch.setattr(server.db, "admin_users", BrokenCollection(), raising=False)

    await server.startup_db()

    assert "connection refused" in caplog.text
