import os
import re
from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import jwt, JWTError
import bcrypt
from dotenv import load_dotenv
import os

load_dotenv()

_ENV_NAME = os.getenv("ENVIRONMENT", os.getenv("ENV", "production")).strip().lower()
_IS_DEV = _ENV_NAME in ("dev", "development", "local", "test")
_SECRET_KEY_ENV = os.getenv("SECRET_KEY")
if _SECRET_KEY_ENV:
    SECRET_KEY = _SECRET_KEY_ENV
elif _IS_DEV:
    SECRET_KEY = "fallback_secret_for_dev_only"
else:
    # Fail closed: never run production with a publicly known signing key.
    raise RuntimeError("SECRET_KEY environment variable must be set in production")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.getenv(
    "GOOGLE_REDIRECT_URI", "https://www.pawinplc.com/api/auth/google/callback"
)
GOOGLE_SCOPES = "openid email profile"

def get_google_oauth():
    from authlib.integrations.requests_client import OAuth2Session
    return OAuth2Session(
        client_id=GOOGLE_CLIENT_ID,
        client_secret=GOOGLE_CLIENT_SECRET,
        scope=GOOGLE_SCOPES,
        redirect_uri=GOOGLE_REDIRECT_URI,
    )

def verify_password(plain_password, hashed_password):
    if isinstance(plain_password, str):
        plain_password = plain_password.encode('utf-8')
    if isinstance(hashed_password, str):
        hashed_password = hashed_password.encode('utf-8')
    return bcrypt.checkpw(plain_password, hashed_password)

def get_password_hash(password):
    if isinstance(password, str):
        password = password.encode('utf-8')
    hashed = bcrypt.hashpw(password, bcrypt.gensalt())
    return hashed.decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    
    # Include password_changed_at claim if present and not None (for token revocation on password change)
    if "password_changed_at" in data and data["password_changed_at"] is not None:
        to_encode.update({"password_changed_at": int(data["password_changed_at"].timestamp())})
    
    # Ensure exp is an integer timestamp for python-jose compatibility
    to_encode.update({"exp": int(expire.timestamp())})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


# Common/breached passwords that must never be accepted.
COMMON_PASSWORDS = {
    "admin123", "password", "password123", "12345678", "123456789",
    "qwerty123", "letmein1", "welcome1", "admin1234", "pawin123",
    "changeme", "iloveyou1", "abc12345", "passw0rd",
}


def validate_password_strength(password: Optional[str]) -> Optional[str]:
    """
    Enforce the platform password policy.

    Returns an error message string when the password is unacceptable, or
    None when it passes. Policy: at least 8 characters, containing at least
    one letter, one number, and one symbol, and not a common password.
    """
    password = password or ""
    if len(password) < 8:
        return "Password must be at least 8 characters"
    if len(password) > 128:
        return "Password must be at most 128 characters"
    if not re.search(r"[A-Za-z]", password):
        return "Password must contain at least one letter"
    if not re.search(r"[0-9]", password):
        return "Password must contain at least one number"
    if not re.search(r"[^A-Za-z0-9]", password):
        return "Password must contain at least one symbol"
    if password.lower() in COMMON_PASSWORDS:
        return "Password is too common or easily guessed"
    return None


# Precomputed hash used to equalise login timing for unknown/Google-only accounts.
DUMMY_PASSWORD_HASH = get_password_hash("timing-equaliser-not-a-real-password")
