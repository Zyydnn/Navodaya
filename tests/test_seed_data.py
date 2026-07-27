from models import CompanyInfo, Project, Service
from seed_data import company_info_seed, projects_seed, services_seed


def test_company_seed_matches_model():
    assert CompanyInfo(**company_info_seed).name == "PT Navodaya Multi Solusi"
    assert set(company_info_seed["coordinates"]) == {"lat", "lng"}


def test_services_seed_matches_model_and_has_unique_ids():
    assert services_seed
    ids = [Service(**service).id for service in services_seed]
    assert len(ids) == len(set(ids))


def test_services_seed_entries_have_features():
    for service in services_seed:
        assert service["features"], service["category"]


def test_projects_seed_matches_model_and_has_unique_ids():
    assert projects_seed
    ids = [Project(**project).id for project in projects_seed]
    assert len(ids) == len(set(ids))


def test_projects_seed_years_are_four_digit():
    for project in projects_seed:
        assert project["year"].isdigit() and len(project["year"]) == 4
