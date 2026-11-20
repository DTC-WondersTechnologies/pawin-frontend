from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# --- Authentication & Users ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    username: Optional[str] = None
    heard_about_us: Optional[str] = None
    role: Optional[str] = "member"
    profile_picture: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    username: Optional[str] = None
    heard_about_us: Optional[str] = None
    profile_picture: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# --- Applications ---
class ApplicationBase(BaseModel):
    full_name: str
    email: EmailStr
    interest_type: str
    message: Optional[str] = None

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationResponse(ApplicationBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class ApplicationUpdate(BaseModel):
    status: Optional[str] = None

# --- Contact Messages ---
class ContactMessageBase(BaseModel):
    full_name: str
    email: EmailStr
    subject: Optional[str] = None
    message: str

class ContactMessageCreate(ContactMessageBase):
    pass

class ContactMessageResponse(ContactMessageBase):
    id: int
    processed: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

class ProfileResponse(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    phone_number: Optional[str] = None
    interest_area: Optional[str] = None

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = None
    heard_about_us: Optional[str] = None
    profile_picture: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    phone_number: Optional[str] = None
    interest_area: Optional[str] = None

class UserWithProfileResponse(UserResponse):
    profile: Optional[ProfileResponse] = None

class AdminUserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    username: Optional[str] = None
    role: Optional[str] = "member"
    is_active: Optional[bool] = True

class AdminUserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    full_name: Optional[str] = None
    username: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None

# --- Events ---
class EventBase(BaseModel):
    title: str
    event_date: str
    event_time: str
    location_name: str
    venue: Optional[str] = None
    maps_url: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Site Content ---
class SiteContentBase(BaseModel):
    id: str
    content_value: str

class SiteContentCreate(SiteContentBase):
    pass

class SiteContentResponse(SiteContentBase):
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Moments ---
class MomentBase(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: str
    sort_order: Optional[int] = 0

class MomentCreate(MomentBase):
    pass

class MomentResponse(MomentBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Audit Logs ---
class AuditLogBase(BaseModel):
    user_email: str
    action: str
    status: str
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    session_id: Optional[str] = None

class AuditLogCreate(AuditLogBase):
    pass

class AuditLogResponse(AuditLogBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Notifications ---
class NotificationCreate(BaseModel):
    title: str
    message: str

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True
