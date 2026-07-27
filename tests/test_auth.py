from datetime import timedelta

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from jose import jwt

from auth import (
    ALGORITHM,
    SECRET_KEY,
    create_access_token,
    get_password_hash,
    verify_password,
    verify_token,
)


def test_password_hash_is_not_plaintext_and_is_salted():
    hashed = get_password_hash("admin")
    assert hashed != "admin"
    assert hashed != get_password_hash("admin")


def test_verify_password_accepts_correct_and_rejects_wrong():
    hashed = get_password_hash("admin")
    assert verify_password("admin", hashed) is True
    assert verify_password("wrong", hashed) is False


def test_create_access_token_encodes_payload_and_default_expiry():
    token = create_access_token({"sub": "admin"})
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    assert payload["sub"] == "admin"
    assert payload["exp"] > 0


def test_create_access_token_honours_custom_expiry():
    short = jwt.decode(
        create_access_token({"sub": "admin"}, expires_delta=timedelta(minutes=1)),
        SECRET_KEY,
        algorithms=[ALGORITHM],
    )
    long = jwt.decode(
        create_access_token({"sub": "admin"}, expires_delta=timedelta(minutes=60)),
        SECRET_KEY,
        algorithms=[ALGORITHM],
    )
    assert short["exp"] < long["exp"]


def test_create_access_token_does_not_mutate_input():
    data = {"sub": "admin"}
    create_access_token(data)
    assert data == {"sub": "admin"}


def _credentials(token: str) -> HTTPAuthorizationCredentials:
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)


def test_verify_token_returns_username():
    token = create_access_token({"sub": "admin"})
    assert verify_token(_credentials(token)) == "admin"


def test_verify_token_rejects_malformed_token():
    with pytest.raises(HTTPException) as exc:
        verify_token(_credentials("not-a-token"))
    assert exc.value.status_code == 401


def test_verify_token_rejects_token_signed_with_other_key():
    token = jwt.encode({"sub": "admin"}, "other-secret", algorithm=ALGORITHM)
    with pytest.raises(HTTPException) as exc:
        verify_token(_credentials(token))
    assert exc.value.status_code == 401


def test_verify_token_rejects_expired_token():
    token = create_access_token({"sub": "admin"}, expires_delta=timedelta(minutes=-5))
    with pytest.raises(HTTPException) as exc:
        verify_token(_credentials(token))
    assert exc.value.status_code == 401


def test_verify_token_rejects_token_without_subject():
    token = create_access_token({"role": "admin"})
    with pytest.raises(HTTPException) as exc:
        verify_token(_credentials(token))
    assert exc.value.status_code == 401
    assert exc.value.detail == "Could not validate credentials"
