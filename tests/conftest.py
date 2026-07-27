import os
import sys
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from mongomock_motor import AsyncMongoMockClient

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "navodaya_test")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key")


@pytest.fixture
def db(monkeypatch):
    """Replace the module-level Motor database with an in-memory mock."""
    import server

    mock_db = AsyncMongoMockClient()["navodaya_test"]
    monkeypatch.setattr(server, "db", mock_db)
    return mock_db


@pytest_asyncio.fixture
async def client(db):
    import server

    transport = ASGITransport(app=server.app)
    async with AsyncClient(transport=transport, base_url="http://test") as async_client:
        yield async_client


@pytest.fixture
def auth_headers():
    from auth import create_access_token

    return {"Authorization": f"Bearer {create_access_token({'sub': 'admin'})}"}


@pytest.fixture
def service_payload():
    return {
        "category": "Consulting",
        "icon": "briefcase",
        "description": "Professional consulting services",
        "features": ["Advisory", "Audit"],
        "detailedContent": "Long form content",
    }


@pytest.fixture
def project_payload():
    return {
        "title": "Smart City Network",
        "category": "Infrastructure",
        "description": "City wide fiber network",
        "year": "2024",
        "image": "https://example.com/image.png",
        "detailedContent": "Long form content",
        "technologies": ["Fiber", "IoT"],
    }
