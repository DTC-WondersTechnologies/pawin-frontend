from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional

# --- Authentication & Users ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(max_length=255)
    username: Optional[str] = Field(default=None, max_length=50)
    heard_about_us: Optional[str] = Field(default=None, max_length=255)
    role: Optional[str] = Field(default="member", max_length=50)
    profile_picture: Optional[str] = Field(default=None, max_length=500)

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
    full_name: str = Field(max_length=255)
    email: EmailStr
    interest_type: str = Field(max_length=100)
    message: Optional[str] = Field(default=None, max_length=5000)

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
    full_name: str = Field(max_length=255)
    email: EmailStr
    subject: Optional[str] = Field(default=None, max_length=255)
    message: str = Field(max_length=5000)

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
    full_name: Optional[str] = Field(default=None, max_length=255)
    username: Optional[str] = Field(default=None, max_length=50)
    heard_about_us: Optional[str] = Field(default=None, max_length=255)
    profile_picture: Optional[str] = Field(default=None, max_length=500)
    bio: Optional[str] = Field(default=None, max_length=5000)
    avatar_url: Optional[str] = Field(default=None, max_length=500)
    phone_number: Optional[str] = Field(default=None, max_length=50)
    interest_area: Optional[str] = Field(default=None, max_length=255)

class UserWithProfileResponse(UserResponse):
    profile: Optional[ProfileResponse] = None

class AdminUserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(max_length=255)
    username: Optional[str] = Field(default=None, max_length=50)
    role: Optional[str] = Field(default="member", max_length=50)
    is_active: Optional[bool] = True

class AdminUserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(default=None, min_length=8, max_length=128)
    full_name: Optional[str] = Field(default=None, max_length=255)
    username: Optional[str] = Field(default=None, max_length=50)
    role: Optional[str] = Field(default=None, max_length=50)
    is_active: Optional[bool] = None

# --- Events ---
class EventBase(BaseModel):
    title: str = Field(max_length=255)
    event_date: str = Field(max_length=50)
    event_time: str = Field(max_length=50)
    location_name: str = Field(max_length=255)
    venue: Optional[str] = Field(default=None, max_length=255)
    maps_url: Optional[str] = Field(default=None, max_length=500)
    description: Optional[str] = Field(default=None, max_length=5000)
    image_url: Optional[str] = Field(default=None, max_length=500)

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Site Content ---
class SiteContentBase(BaseModel):
    id: str = Field(max_length=100)
    content_value: str = Field(max_length=100000)

class SiteContentCreate(SiteContentBase):
    pass

class SiteContentResponse(SiteContentBase):
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Moments ---
class MomentBase(BaseModel):
    title: str = Field(max_length=255)
    description: Optional[str] = Field(default=None, max_length=5000)
    image_url: str = Field(max_length=500)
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
    user_email: str = Field(max_length=255)
    action: str = Field(max_length=255)
    status: str = Field(max_length=50)
    ip_address: Optional[str] = Field(default=None, max_length=45)
    user_agent: Optional[str] = Field(default=None, max_length=500)
    session_id: Optional[str] = Field(default=None, max_length=255)

class AuditLogCreate(AuditLogBase):
    pass

class AuditLogResponse(AuditLogBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Notifications ---
class NotificationCreate(BaseModel):
    title: str = Field(max_length=255)
    message: str = Field(max_length=5000)

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True
