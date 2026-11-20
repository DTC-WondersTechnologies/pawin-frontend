from dotenv import load_dotenv
load_dotenv()
from sqlalchemy import inspect, text
from app.database import engine, Base
from app.models import User

def column_exists(insp, table, column):
    return column in {c['name'] for c in insp.get_columns(table)}

def index_exists(insp, table, name):
    return name in {ix['name'] for ix in insp.get_indexes(table)}

def main():
    insp = inspect(engine)
    if "users" not in set(insp.get_table_names()):
        Base.metadata.create_all(bind=engine)
        print("Created users table")
        return

    with engine.begin() as conn:
        if not column_exists(insp, "users", "username"):
            conn.execute(text("ALTER TABLE users ADD COLUMN username VARCHAR(100) NULL"))
            print("Added column users.username")
        if not column_exists(insp, "users", "google_id"):
            conn.execute(text("ALTER TABLE users ADD COLUMN google_id VARCHAR(255) NULL"))
            print("Added column users.google_id")
        if not column_exists(insp, "users", "heard_about_us"):
            conn.execute(text("ALTER TABLE users ADD COLUMN heard_about_us TEXT NULL"))
            print("Added column users.heard_about_us")
        else:
            conn.execute(text("ALTER TABLE users MODIFY heard_about_us TEXT NULL"))
            print("Widened users.heard_about_us to TEXT")
        if not column_exists(insp, "users", "profile_picture"):
            conn.execute(text("ALTER TABLE users ADD COLUMN profile_picture VARCHAR(500) NULL"))
            print("Added column users.profile_picture")

        # Make hashed_password nullable (Google-only users)
        db_cols = {c['name'] for c in insp.get_columns("users")}
        if "hashed_password" in db_cols:
            try:
                conn.execute(text("ALTER TABLE users MODIFY hashed_password VARCHAR(255) NULL"))
                print("Made users.hashed_password nullable")
            except Exception as e:
                print(f"Note: could not modify hashed_password: {e}")

    # Backfill usernames from email prefix with dedup (run before unique index)
    from app.database import SessionLocal
    db = SessionLocal()
    rows = db.query(User).filter(User.username.is_(None)).all()
    count = 0
    for user in rows:
        prefix = (user.email.split("@")[0] or "user").lower()
        base = "".join(ch for ch in prefix if ch.isalnum() or ch in "._-")[:80] or "user"
        candidate = base
        suffix = 2
        while db.query(User).filter(User.username == candidate).first() is not None:
            candidate = f"{base}{suffix}"
            suffix += 1
        user.username = candidate
        count += 1
    db.commit()
    db.close()
    print(f"Backfilled usernames for {count} user(s)")

    # Unique indexes (after backfill so dedup already ran)
    insp = inspect(engine)
    with engine.begin() as conn:
        if not index_exists(insp, "users", "ix_users_username"):
            conn.execute(text("ALTER TABLE users ADD UNIQUE INDEX ix_users_username (username)"))
            print("Added unique index ix_users_username")
        if not index_exists(insp, "users", "ix_users_google_id"):
            conn.execute(text("ALTER TABLE users ADD UNIQUE INDEX ix_users_google_id (google_id)"))
            print("Added unique index ix_users_google_id")

    print("Auth migration complete")

if __name__ == "__main__":
    main()