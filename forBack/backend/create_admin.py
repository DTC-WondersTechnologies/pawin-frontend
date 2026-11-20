from dotenv import load_dotenv
load_dotenv()
import sys
from app.database import SessionLocal, engine
from app.models import User, Profile, Base
from app.auth import get_password_hash

# Ensure all tables are created in the database first
Base.metadata.create_all(bind=engine)

def create_admin(email, password, full_name):
    db = SessionLocal()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        if existing.role != "admin":
            existing.role = "admin"
            db.commit()
            print(f"User {email} updated to admin role!")
        else:
            print(f"Admin user {email} already exists!")
        return

    hashed_password = get_password_hash(password)
    user = User(email=email, hashed_password=hashed_password, role="admin")
    db.add(user)
    db.commit()
    db.refresh(user)

    profile = Profile(user_id=user.id, full_name=full_name)
    db.add(profile)
    db.commit()
    print(f"Admin user {email} created successfully!")

if __name__ == "__main__":
    create_admin("admindtc@pawinplc.com", "admin123", "System Administrator")
