from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.responses import StreamingResponse, RedirectResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import timedelta, datetime as dt, timezone
import os
import asyncio
import json
import traceback
import secrets
import time
import threading
from fastapi import File, UploadFile
import cloudinary
import cloudinary.uploader

from . import models, schemas, auth, security
from .database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

ENVIRONMENT = os.getenv("ENVIRONMENT", os.getenv("ENV", "production")).strip().lower()
IS_DEV = ENVIRONMENT in ("dev", "development", "local", "test")

app = FastAPI(
    title="PAWIN API",
    description="FastAPI Backend for PAWIN",
    # API docs (schema disclosure) are only exposed in development.
    docs_url="/docs" if IS_DEV else None,
    redoc_url="/redoc" if IS_DEV else None,
    openapi_url="/openapi.json" if IS_DEV else None,
)

# Configure CORS — explicit allowlist. Override with CORS_ORIGINS (comma-separated).
_DEFAULT_CORS_ORIGINS = [
    "https://www.pawinplc.com",
    "https://pawinplc.com",
    "https://chamber.pawinplc.com",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
_cors_env = os.getenv("CORS_ORIGINS", "").strip()
CORS_ORIGINS = [o.strip() for o in _cors_env.split(",") if o.strip()] or _DEFAULT_CORS_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

FRONTEND_URL = os.getenv("FRONTEND_URL", "https://www.pawinplc.com")

app.add_middleware(
    SessionMiddleware,
    secret_key=auth.SECRET_KEY,
    max_age=3600,
    same_site="lax",
    https_only=not IS_DEV,
)

# --- Anti-automation / rate limiting ---
LOGIN_LIMITER = security.SlidingWindowRateLimiter(max_attempts=10, window_seconds=300)
LOGIN_IP_LIMITER = security.SlidingWindowRateLimiter(max_attempts=30, window_seconds=300)
REGISTER_LIMITER = security.SlidingWindowRateLimiter(max_attempts=5, window_seconds=3600)
PUBLIC_FORM_LIMITER = security.SlidingWindowRateLimiter(max_attempts=5, window_seconds=600)
PASSWORD_LIMITER = security.SlidingWindowRateLimiter(max_attempts=5, window_seconds=900)

MAX_JSON_BODY_BYTES = 1_000_000  # 1 MB for non-upload JSON requests
_ALLOWED_AUDIT_STATUSES = {"success", "failure", "error"}


def client_ip(request: Request) -> str:
    return request.client.host if request and request.client else "unknown"


def enforce_rate_limit(limiter: security.SlidingWindowRateLimiter, key: str) -> None:
    retry_after = limiter.check(key)
    if retry_after is not None:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please try again later.",
            headers={"Retry-After": str(retry_after)},
        )


def write_audit(db: Session, email: str, action: str, audit_status: str, request: Optional[Request] = None) -> None:
    """Persist a server-side audit entry. Never raises to the caller."""
    try:
        ip = request.client.host if request and request.client else None
        user_agent = request.headers.get("user-agent") if request else None
        db.add(models.AuditLog(
            user_email=security.sanitize_log_value(email, 255),
            action=security.sanitize_log_value(action, 255),
            status=security.sanitize_log_value(audit_status, 50) or "success",
            ip_address=ip,
            user_agent=security.sanitize_log_value(user_agent, 500) if user_agent else None,
        ))
        db.commit()
    except Exception:
        db.rollback()


# --- One-time OAuth login codes (avoid passing JWTs in the URL) ---
LOGIN_CODE_TTL_SECONDS = 60
_login_codes: dict[str, tuple[str, float]] = {}
_login_codes_lock = threading.Lock()


def issue_login_code(token: str) -> str:
    code = secrets.token_urlsafe(32)
    now = time.time()
    with _login_codes_lock:
        for key, (_tok, exp) in list(_login_codes.items()):
            if exp < now:
                _login_codes.pop(key, None)
        _login_codes[code] = (token, now + LOGIN_CODE_TTL_SECONDS)
    return code


def consume_login_code(code: str) -> Optional[str]:
    if not code:
        return None
    with _login_codes_lock:
        entry = _login_codes.pop(code, None)
    if not entry:
        return None
    token, expires_at = entry
    if time.time() > expires_at:
        return None
    return token


@app.middleware("http")
async def limit_request_body_size(request: Request, call_next):
    # Uploads are streamed to Cloudinary and handled separately.
    if not request.url.path.startswith("/api/upload"):
        content_length = request.headers.get("content-length")
        if content_length and content_length.isdigit() and int(content_length) > MAX_JSON_BODY_BYTES:
            return JSONResponse(status_code=413, content={"detail": "Request body too large"})
    return await call_next(request)


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = auth.jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            print("Token decode failed: 'sub' (email) is None")
            raise credentials_exception
        # Token revocation on password change: reject if the user's password was changed
        # after this token was issued. The JWT carries a `password_changed_at` claim
        # set at token creation time; if the user's DB row has a newer timestamp, force re-auth.
        token_changed_at = payload.get("password_changed_at")
        if token_changed_at is not None:
            user = db.query(models.User).filter(models.User.email == email).first()
            if user and user.password_changed_at and user.password_changed_at > datetime.fromtimestamp(token_changed_at, tz=timezone.utc):
                raise credentials_exception
        else:
            # No claim in token — user might be old; still fetch user below.
            pass
    except auth.JWTError as e:
        print(f"JWT decode error: {e}")
        raise credentials_exception
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        print(f"User not found for email: {email}")
        raise credentials_exception
    return user

@app.get("/")
def read_root():
    return {"message": "Welcome to the PAWIN API"}

# --- Auth Endpoints ---
@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, request: Request = None, db: Session = Depends(get_db)):
    if request is not None:
        enforce_rate_limit(REGISTER_LIMITER, client_ip(request))
    try:
        db_user = db.query(models.User).filter(models.User.email == user.email).first()
        if db_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        password_error = auth.validate_password_strength(user.password)
        if password_error:
            raise HTTPException(status_code=400, detail=password_error)

        hashed_password = auth.get_password_hash(user.password)
        username = (user.username or "").strip() or derive_username(db, user.email)
        new_user = models.User(
            email=user.email,
            hashed_password=hashed_password,
            username=username,
            heard_about_us=user.heard_about_us,
            role=user.role,
            profile_picture=user.profile_picture,
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        # Create profile
        new_profile = models.Profile(user_id=new_user.id, full_name=user.full_name)
        db.add(new_profile)
        db.commit()

        write_audit(db, new_user.email, "Account registered", "success", request)
        return new_user
    except HTTPException:
        raise
    except Exception:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Something went wrong. Please try again.")

@app.post("/api/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), request: Request = None, db: Session = Depends(get_db)):
    # Anti-automation: limit per (IP + account) and per IP.
    email_key = (form_data.username or "").strip().lower()[:255]
    ip = client_ip(request) if request else "unknown"
    enforce_rate_limit(LOGIN_LIMITER, f"{ip}:{email_key}")
    enforce_rate_limit(LOGIN_IP_LIMITER, ip)

    # Oversized credentials are rejected before any hashing work.
    if len(form_data.username or "") > 255 or len(form_data.password or "") > 128:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    # Use a single generic error for every failure mode to avoid account
    # enumeration (unknown email, Google-only account, deactivated, bad password).
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect email or password",
        headers={"WWW-Authenticate": "Bearer"},
    )
    # Perform a dummy hash comparison for unknown/Google-only accounts so the
    # response time does not reveal whether an account exists.
    if not user or not user.hashed_password:
        auth.verify_password(form_data.password or "x", auth.DUMMY_PASSWORD_HASH)
        write_audit(db, form_data.username, "Failed login attempt", "failure", request)
        raise credentials_error
    if user.is_active is False:
        auth.verify_password(form_data.password or "x", user.hashed_password)
        write_audit(db, form_data.username, "Login blocked (inactive account)", "failure", request)
        raise credentials_error
    if not auth.verify_password(form_data.password, user.hashed_password):
        write_audit(db, user.email, "Failed login attempt", "failure", request)
        raise credentials_error

    # Successful login clears the per-account failure counter.
    LOGIN_LIMITER.reset(f"{ip}:{email_key}")
    write_audit(db, user.email, "Successful login", "success", request)

    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role, "password_changed_at": user.password_changed_at}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/auth/exchange-code")
def exchange_login_code(body: dict):
    """Exchange a one-time OAuth login code for an access token."""
    code = (body or {}).get("code") or ""
    token = consume_login_code(code)
    if not token:
        raise HTTPException(status_code=400, detail="Invalid or expired login code")
    return {"access_token": token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=schemas.UserWithProfileResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

def derive_username(db: Session, email: str, preferred: str = "") -> str:
    """Generate a unique username from an email prefix, with numeric suffix on collision."""
    preferred = (preferred or "").strip().lower()
    base = preferred or email.split("@")[0].lower()
    base = "".join(ch for ch in base if ch.isalnum() or ch in "._-")[:80] or "user"
    candidate = base
    suffix = 2
    while db.query(models.User).filter(models.User.username == candidate).first():
        candidate = f"{base}{suffix}"
        suffix += 1
    return candidate

@app.get("/api/auth/google")
def google_authorize(request: Request):
    if not auth.GOOGLE_CLIENT_ID or not auth.GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=503, detail="Google sign in is not configured")
    session = auth.get_google_oauth()
    uri, state = session.create_authorization_url(
        "https://accounts.google.com/o/oauth2/v2/auth"
    )
    request.session["google_oauth_state"] = state
    return RedirectResponse(url=uri, status_code=status.HTTP_302_FOUND)

@app.get("/api/auth/google/callback")
def google_callback(request: Request, db: Session = Depends(get_db)):
    if not auth.GOOGLE_CLIENT_ID or not auth.GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=503, detail="Google sign in is not configured")
    expected_state = request.session.get("google_oauth_state")
    state = request.query_params.get("state")
    if expected_state and state != expected_state:
        redirect_target = f"{FRONTEND_URL}/signin?error=invalid_state"
        return RedirectResponse(url=redirect_target, status_code=status.HTTP_302_FOUND)

    session = auth.get_google_oauth()
    try:
        token = session.fetch_token(
            "https://oauth2.googleapis.com/token",
            authorization_response=str(request.url),
        )
        userinfo = session.get("https://openidconnect.googleapis.com/v1/userinfo").json()
    except Exception as e:
        traceback.print_exc()
        redirect_target = f"{FRONTEND_URL}/signin?error=google_auth_failed"
        return RedirectResponse(url=redirect_target, status_code=status.HTTP_302_FOUND)

    email = (userinfo.get("email") or "").lower()
    google_id = str(userinfo.get("sub") or "")
    if not email:
        redirect_target = f"{FRONTEND_URL}/signin?error=no_email"
        return RedirectResponse(url=redirect_target, status_code=status.HTTP_302_FOUND)

    is_new_user = False
    user = db.query(models.User).filter(models.User.google_id == google_id).first()
    if not user:
        user = db.query(models.User).filter(models.User.email == email).first()
        if user:
            user.google_id = google_id
            if not user.profile_picture and userinfo.get("picture"):
                user.profile_picture = userinfo.get("picture")
        else:
            username = derive_username(
                db, email, (userinfo.get("email") or "").split("@")[0]
            )
            user = models.User(
                email=email,
                google_id=google_id,
                username=username,
                hashed_password=None,
                role="member",
                profile_picture=userinfo.get("picture") or None,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            user_profile = models.Profile(
                user_id=user.id,
                full_name=userinfo.get("name") or "",
                avatar_url=userinfo.get("picture") or None,
            )
            db.add(user_profile)
            db.commit()
            is_new_user = True
    db.commit()

    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role, "password_changed_at": user.password_changed_at},
        expires_delta=timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    redirect_target = (
        f"{FRONTEND_URL}/auth/callback?code={issue_login_code(access_token)}&is_new={str(is_new_user).lower()}"
    )
    return RedirectResponse(url=redirect_target, status_code=status.HTTP_302_FOUND)

@app.post("/api/auth/set-password")
def set_password(
    body: dict,
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if request is not None:
        enforce_rate_limit(PASSWORD_LIMITER, client_ip(request))
    body = body or {}
    password = body.get("password") or ""
    # If the account already has a password, require the current password
    # (step-up) so a stolen bearer token cannot silently change it.
    if current_user.hashed_password:
        current_password = body.get("current_password") or ""
        if not current_password or not auth.verify_password(current_password, current_user.hashed_password):
            write_audit(db, current_user.email, "Blocked set-password (missing/incorrect current password)", "failure", request)
            raise HTTPException(status_code=400, detail="Current password is required and must be correct")
    password_error = auth.validate_password_strength(password)
    if password_error:
        raise HTTPException(status_code=400, detail=password_error)
    current_user.hashed_password = auth.get_password_hash(password)
    current_user.password_changed_at = dt.now(timezone.utc)
    db.commit()
    write_audit(db, current_user.email, "Password set", "success", request)
    return {"message": "Password set successfully"}

@app.post("/api/auth/change-password")
def change_password(
    body: dict,
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if request is not None:
        enforce_rate_limit(PASSWORD_LIMITER, client_ip(request))
    current_password = (body or {}).get("current_password") or ""
    new_password = (body or {}).get("new_password") or ""
    if not current_user.hashed_password:
        raise HTTPException(status_code=400, detail="This account has no password set")
    if not auth.verify_password(current_password, current_user.hashed_password):
        write_audit(db, current_user.email, "Blocked password change (incorrect current password)", "failure", request)
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if current_password == new_password:
        raise HTTPException(status_code=400, detail="New password must be different from the current one")
    password_error = auth.validate_password_strength(new_password)
    if password_error:
        raise HTTPException(status_code=400, detail=password_error)
    current_user.hashed_password = auth.get_password_hash(new_password)
    current_user.password_changed_at = dt.now(timezone.utc)
    db.commit()
    write_audit(db, current_user.email, "Password changed", "success", request)
    return {"message": "Password changed successfully"}

# --- Application Endpoints ---
@app.post("/api/applications", response_model=schemas.ApplicationResponse)
def create_application(application: schemas.ApplicationCreate, request: Request = None, db: Session = Depends(get_db)):
    if request is not None:
        enforce_rate_limit(PUBLIC_FORM_LIMITER, client_ip(request))
    db_app = models.Application(**application.model_dump())
    db.add(db_app)
    db.commit()
    db.refresh(db_app)
    return db_app

@app.get("/api/applications", response_model=List[schemas.ApplicationResponse])
def get_applications(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    apps = db.query(models.Application).offset(skip).limit(limit).all()
    return apps

@app.get("/api/applications/me", response_model=List[schemas.ApplicationResponse])
def get_my_applications(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Application).filter(models.Application.email == current_user.email).all()

# --- Contact Endpoints ---
@app.post("/api/contact", response_model=schemas.ContactMessageResponse)
def create_contact_message(message: schemas.ContactMessageCreate, request: Request = None, db: Session = Depends(get_db)):
    if request is not None:
        enforce_rate_limit(PUBLIC_FORM_LIMITER, client_ip(request))
    db_msg = models.ContactMessage(**message.model_dump())
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg

@app.get("/api/contact", response_model=List[schemas.ContactMessageResponse])
def get_contact_messages(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    msgs = db.query(models.ContactMessage).offset(skip).limit(limit).all()
    return msgs

# --- Generic Delete (for Applications/Contacts) ---
@app.delete("/api/applications/{app_id}")
def delete_application(app_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_app = db.query(models.Application).filter(models.Application.id == app_id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(db_app)
    db.commit()
    return {"ok": True}

@app.patch("/api/applications/{app_id}", response_model=schemas.ApplicationResponse)
async def update_application(app_id: int, update: schemas.ApplicationUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_app = db.query(models.Application).filter(models.Application.id == app_id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")
    if update.status is not None:
        db_app.status = update.status
        if update.status == 'approved':
            # Map interest_type to user role
            role_map = {'innovator': 'innovator', 'investor': 'investor', 'community': 'member', 'career': 'member', 'general': 'member'}
            user_role = role_map.get(db_app.interest_type, 'member')
            # Check if user exists
            db_user = db.query(models.User).filter(models.User.email == db_app.email).first()
            if not db_user:
                import secrets
                temp_password = secrets.token_urlsafe(12)
                hashed_pw = auth.get_password_hash(temp_password)
                db_user = models.User(email=db_app.email, hashed_password=hashed_pw, role=user_role)
                db.add(db_user)
                db.flush()
                # Create profile
                db_profile = models.Profile(user_id=db_user.id, full_name=db_app.full_name)
                db.add(db_profile)
            else:
                db_user.role = user_role
                if db_user.profile:
                    db_user.profile.full_name = db_app.full_name
    db.commit()
    db.refresh(db_app)
    await notif_manager.broadcast({
        "type": "application_status",
        "email": db_app.email,
        "full_name": db_app.full_name,
        "interest_type": db_app.interest_type,
        "status": db_app.status,
    })
    return db_app

@app.delete("/api/contact/{msg_id}")
def delete_contact(msg_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_msg = db.query(models.ContactMessage).filter(models.ContactMessage.id == msg_id).first()
    if not db_msg:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(db_msg)
    db.commit()
    return {"ok": True}

@app.patch("/api/contact/{msg_id}/process")
def process_contact_message(msg_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_msg = db.query(models.ContactMessage).filter(models.ContactMessage.id == msg_id).first()
    if not db_msg:
        raise HTTPException(status_code=404, detail="Message not found")
    db_msg.processed = not db_msg.processed
    db.commit()
    return {"ok": True, "processed": db_msg.processed}

# --- Users endpoint ---
@app.get("/api/users", response_model=List[schemas.UserWithProfileResponse])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return db.query(models.User).offset(skip).limit(limit).all()

@app.post("/api/users", response_model=schemas.UserWithProfileResponse)
def create_user(user: schemas.AdminUserCreate, request: Request = None, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    password_error = auth.validate_password_strength(user.password)
    if password_error:
        raise HTTPException(status_code=400, detail=password_error)

    username = (user.username or "").strip() or derive_username(db, user.email)
    taken = db.query(models.User).filter(models.User.username == username).first()
    if taken:
        raise HTTPException(status_code=409, detail="Username already taken")

    new_user = models.User(
        email=user.email,
        hashed_password=auth.get_password_hash(user.password),
        username=username,
        role=user.role or "member",
        is_active=True if user.is_active is None else user.is_active,
        profile_picture=None,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    profile = models.Profile(user_id=new_user.id, full_name=user.full_name)
    db.add(profile)
    db.commit()
    db.refresh(new_user)
    write_audit(db, current_user.email, f"Created user {new_user.email}", "success", request)
    return new_user

@app.patch("/api/users/{user_id}", response_model=schemas.UserWithProfileResponse)
def update_user(user_id: str, update: schemas.AdminUserUpdate, request: Request = None, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    if update.email is not None and update.email != db_user.email:
        if db.query(models.User).filter(models.User.email == update.email, models.User.id != user_id).first():
            raise HTTPException(status_code=400, detail="Email already registered")
        db_user.email = update.email

    if update.username is not None:
        username = update.username.strip()
        if not username:
            raise HTTPException(status_code=400, detail="Username cannot be empty")
        if db.query(models.User).filter(models.User.username == username, models.User.id != user_id).first():
            raise HTTPException(status_code=409, detail="Username already taken")
        db_user.username = username

    if update.password:
        password_error = auth.validate_password_strength(update.password)
        if password_error:
            raise HTTPException(status_code=400, detail=password_error)
        db_user.hashed_password = auth.get_password_hash(update.password)

    if update.role is not None:
        db_user.role = update.role

    if update.is_active is not None:
        db_user.is_active = update.is_active

    if update.full_name is not None:
        profile = db.query(models.Profile).filter(models.Profile.user_id == user_id).first()
        if profile:
            profile.full_name = update.full_name
        else:
            db.add(models.Profile(user_id=user_id, full_name=update.full_name))

    db.commit()
    db.refresh(db_user)
    write_audit(db, current_user.email, f"Updated user {db_user.email}", "success", request)
    return db_user

@app.delete("/api/users/{user_id}")
def delete_user(user_id: str, request: Request = None, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    deleted_email = db_user.email
    db.query(models.Profile).filter(models.Profile.user_id == user_id).delete()
    db.delete(db_user)
    db.commit()
    write_audit(db, current_user.email, f"Deleted user {deleted_email}", "success", request)
    return {"ok": True}

@app.patch("/api/profile", response_model=schemas.ProfileResponse)
def update_profile(update: schemas.ProfileUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    if update.username is not None:
        username = update.username.strip()
        if not username:
            raise HTTPException(status_code=400, detail="Username cannot be empty")
        taken = db.query(models.User).filter(
            models.User.username == username, models.User.id != current_user.id
        ).first()
        if taken:
            raise HTTPException(status_code=409, detail="Username already taken")
        current_user.username = username
    if update.heard_about_us is not None:
        current_user.heard_about_us = update.heard_about_us.strip()
    if update.profile_picture is not None:
        current_user.profile_picture = update.profile_picture.strip()
    for var, value in vars(update).items():
        if value is not None and var not in ("username", "heard_about_us", "profile_picture"):
            setattr(profile, var, value)
    if update.interest_area:
        app_row = db.query(models.Application).filter(models.Application.email == current_user.email).first()
        if app_row:
            app_row.interest_type = update.interest_area
            app_row.status = "pending"
        else:
            db.add(models.Application(
                full_name=profile.full_name or current_user.email,
                email=current_user.email,
                interest_type=update.interest_area,
                status="pending",
            ))
    db.commit()
    db.refresh(profile)
    return profile

# --- Events Endpoints ---
@app.post("/api/events", response_model=schemas.EventResponse)
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_event = models.Event(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

@app.get("/api/events", response_model=List[schemas.EventResponse])
def get_events(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Event).order_by(models.Event.event_date.desc()).offset(skip).limit(limit).all()

@app.delete("/api/events/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(db_event)
    db.commit()
    return {"ok": True}

@app.put("/api/events/{event_id}", response_model=schemas.EventResponse)
def update_event(event_id: int, event: schemas.EventCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    for var, value in vars(event).items():
        setattr(db_event, var, value) if value is not None else None
    
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

# --- Site Content Endpoints ---
@app.post("/api/content", response_model=schemas.SiteContentResponse)
def update_site_content(content: schemas.SiteContentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_content = db.query(models.SiteContent).filter(models.SiteContent.id == content.id).first()
    if db_content:
        db_content.content_value = security.sanitize_content_value(content.content_value)
    else:
        db_content = models.SiteContent(id=content.id, content_value=security.sanitize_content_value(content.content_value))
        db.add(db_content)
    db.commit()
    db.refresh(db_content)
    return db_content

@app.get("/api/content", response_model=List[schemas.SiteContentResponse])
def get_site_content(db: Session = Depends(get_db)):
    return db.query(models.SiteContent).all()

@app.delete("/api/content/{content_id}")
def delete_site_content(content_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_content = db.query(models.SiteContent).filter(models.SiteContent.id == content_id).first()
    if not db_content:
        raise HTTPException(status_code=404, detail="Content not found")
    db.delete(db_content)
    db.commit()
    return {"message": "Content deleted"}

# --- Moments Endpoints ---
@app.post("/api/moments", response_model=schemas.MomentResponse)
def create_moment(moment: schemas.MomentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_moment = models.Moment(**moment.model_dump())
    db.add(db_moment)
    db.commit()
    db.refresh(db_moment)
    return db_moment

@app.get("/api/moments", response_model=List[schemas.MomentResponse])
def get_moments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Moment).filter(models.Moment.is_active == True).order_by(models.Moment.sort_order).offset(skip).limit(limit).all()

@app.get("/api/moments/all", response_model=List[schemas.MomentResponse])
def get_all_moments(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return db.query(models.Moment).order_by(models.Moment.sort_order).all()

@app.put("/api/moments/{moment_id}", response_model=schemas.MomentResponse)
def update_moment(moment_id: int, moment: schemas.MomentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_moment = db.query(models.Moment).filter(models.Moment.id == moment_id).first()
    if not db_moment:
        raise HTTPException(status_code=404, detail="Moment not found")
    for var, value in vars(moment).items():
        setattr(db_moment, var, value) if value is not None else None
    db.commit()
    db.refresh(db_moment)
    return db_moment

@app.delete("/api/moments/{moment_id}")
def delete_moment(moment_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_moment = db.query(models.Moment).filter(models.Moment.id == moment_id).first()
    if not db_moment:
        raise HTTPException(status_code=404, detail="Moment not found")
    db.delete(db_moment)
    db.commit()
    return {"ok": True}

# --- Audit Logs Endpoints ---
@app.post("/api/audit", response_model=schemas.AuditLogResponse)
def create_audit_log(log: schemas.AuditLogCreate, request: Request, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Only administrators may create audit entries, and the acting identity is
    # taken from the authenticated token (never trusted from the request body).
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")

    client_host = request.client.host if request.client else None
    user_agent = request.headers.get("User-Agent", None)
    session_id = request.cookies.get("session") or request.headers.get("X-Session-ID", None)

    raw_status = security.sanitize_log_value(log.status, 50).lower()
    audit_status = raw_status if raw_status in _ALLOWED_AUDIT_STATUSES else "success"

    db_log = models.AuditLog(
        user_email=current_user.email,
        action=security.sanitize_log_value(log.action, 255),
        status=audit_status,
        ip_address=client_host,
        user_agent=security.sanitize_log_value(user_agent, 500) if user_agent else None,
        session_id=security.sanitize_log_value(session_id, 255) if session_id else None,
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log

@app.get("/api/audit", response_model=List[schemas.AuditLogResponse])
def get_audit_logs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return db.query(models.AuditLog).order_by(models.AuditLog.created_at.desc()).offset(skip).limit(limit).all()

# --- Media Upload Endpoint ---
@app.post("/api/upload")
async def upload_media(file: UploadFile = File(...), current_user: models.User = Depends(get_current_user)):
    try:
        resource_type = "video" if file.content_type.startswith("video/") else "image"
        result = cloudinary.uploader.upload(
            file.file, 
            resource_type=resource_type,
            folder="pawin_uploads"
        )
        return {"url": result.get("secure_url")}
    except Exception:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Upload failed. Please try again.")

# --- SSE Notification Manager ---
class NotificationManager:
    def __init__(self):
        self.queues: List[asyncio.Queue] = []

    async def subscribe(self):
        queue = asyncio.Queue()
        self.queues.append(queue)
        return queue

    def unsubscribe(self, queue):
        if queue in self.queues:
            self.queues.remove(queue)

    async def broadcast(self, data: dict):
        for queue in self.queues:
            await queue.put(data)

notif_manager = NotificationManager()

@app.get("/api/notifications/stream")
async def stream_notifications(request: Request):
    queue = await notif_manager.subscribe()
    async def event_generator():
        try:
            while True:
                data = await queue.get()
                yield f"data: {json.dumps(data)}\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            notif_manager.unsubscribe(queue)
    return StreamingResponse(event_generator(), media_type="text/event-stream")

# --- Notification Endpoints ---
@app.post("/api/notifications", response_model=schemas.NotificationResponse)
async def create_notification(notification: schemas.NotificationCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db_notification = models.Notification(title=notification.title, message=notification.message)
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)
    await notif_manager.broadcast({
        "id": db_notification.id,
        "title": db_notification.title,
        "message": db_notification.message,
        "created_at": db_notification.created_at.isoformat() if db_notification.created_at else None,
    })
    return db_notification

@app.get("/api/notifications", response_model=List[schemas.NotificationResponse])
def get_notifications(db: Session = Depends(get_db)):
    return db.query(models.Notification).order_by(models.Notification.created_at.desc()).all()

@app.delete("/api/notifications/{notification_id}")
def delete_notification(notification_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Not enough permissions")
    db.query(models.Notification).filter(models.Notification.id == notification_id).delete()
    db.commit()
    return {"message": "Notification deleted"}
