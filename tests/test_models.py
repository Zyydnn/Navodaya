from datetime import datetime
from uuid import UUID

import pytest
from pydantic import ValidationError

from models import (
    AdminLogin,
    AdminUser,
    CompanyInfo,
    CompanyInfoUpdate,
    ContactMessage,
    ContactMessageCreate,
    Project,
    ProjectCreate,
    ProjectUpdate,
    Service,
    ServiceCreate,
    ServiceUpdate,
    Token,
)

COMPANY_FIELDS = {
    "name": "PT Navodaya Multi Solusi",
    "tagline": "Driven by Purpose",
    "subline": "Turning ambition into action",
    "description": "Business infrastructure",
    "mission": "Trusted partner",
    "phone": "08111020175",
    "email": "office@example.com",
    "address": "Yogyakarta, Indonesia",
    "coordinates": {"lat": -7.67, "lng": 110.33},
    "mapLink": "https://maps.example.com",
    "logo": "https://example.com/logo.png",
}


def test_company_info_requires_all_fields():
    company = CompanyInfo(**COMPANY_FIELDS)
    assert company.coordinates == {"lat": -7.67, "lng": 110.33}

    with pytest.raises(ValidationError):
        CompanyInfo(**{k: v for k, v in COMPANY_FIELDS.items() if k != "logo"})


def test_company_info_update_defaults_to_all_none():
    update = CompanyInfoUpdate()
    assert set(update.dict().values()) == {None}


def test_company_info_update_partial_keeps_only_given_values():
    update = CompanyInfoUpdate(name="New Name", phone="0800")
    non_null = {k: v for k, v in update.dict().items() if v is not None}
    assert non_null == {"name": "New Name", "phone": "0800"}


def test_service_generates_unique_uuid_ids():
    fields = {
        "category": "Consulting",
        "icon": "briefcase",
        "description": "desc",
        "features": ["a"],
    }
    first, second = Service(**fields), Service(**fields)
    assert UUID(first.id)
    assert first.id != second.id
    assert first.detailedContent is None


def test_service_keeps_explicit_id():
    service = Service(id="1", category="c", icon="i", description="d", features=[])
    assert service.id == "1"


def test_service_create_requires_features_list():
    with pytest.raises(ValidationError):
        ServiceCreate(category="c", icon="i", description="d")


def test_service_update_allows_empty_payload():
    assert ServiceUpdate().dict() == {
        "category": None,
        "icon": None,
        "description": None,
        "features": None,
        "detailedContent": None,
    }


def test_project_defaults_and_required_fields():
    project = Project(
        title="t", category="c", description="d", year="2024", image="img"
    )
    assert UUID(project.id)
    assert project.technologies is None

    with pytest.raises(ValidationError):
        ProjectCreate(title="t", category="c", description="d", year="2024")


def test_project_update_partial_payload():
    update = ProjectUpdate(year="2025")
    non_null = {k: v for k, v in update.dict().items() if v is not None}
    assert non_null == {"year": "2025"}


def test_contact_message_defaults():
    message = ContactMessage(name="Ada", email="ada@example.com", message="Hi")
    assert UUID(message.id)
    assert message.isRead is False
    assert isinstance(message.createdAt, datetime)


def test_contact_message_create_requires_message():
    with pytest.raises(ValidationError):
        ContactMessageCreate(name="Ada", email="ada@example.com")


def test_admin_models():
    user = AdminUser(username="admin", hashedPassword="hashed")
    login = AdminLogin(username="admin", password="admin")
    token = Token(access_token="abc", token_type="bearer")
    assert (user.username, login.password, token.token_type) == (
        "admin",
        "admin",
        "bearer",
    )
