from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.core.rate_limit import limiter
from app.models.habit import Habit
from app.models.user import User
from app.schemas.auth import AuthResponse, LoginRequest, ProfileUpdateRequest, RegisterRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


STARTER_HABITS = [
    {"name": "Morning hydration", "category": "Health", "target": 1, "unit": "times", "color": "#38bdf8", "reminder_enabled": True, "reminder_time": "07:00"},
    {"name": "Meditation", "category": "Mindfulness", "target": 10, "unit": "minutes", "color": "#8b5cf6", "reminder_enabled": True, "reminder_time": "07:30"},
    {"name": "Exercise", "category": "Fitness", "target": 30, "unit": "minutes", "color": "#f97316", "reminder_enabled": True, "reminder_time": "08:00"},
    {"name": "Read a book", "category": "Learning", "target": 20, "unit": "minutes", "color": "#22c55e", "reminder_enabled": True, "reminder_time": "20:30"},
    {"name": "Sleep 8 hours", "category": "Health", "target": 8, "unit": "hours", "color": "#6366f1", "reminder_enabled": True, "reminder_time": "22:30"},
    {"name": "Eat healthy meals", "category": "Nutrition", "target": 3, "unit": "meals", "color": "#eab308", "reminder_enabled": False, "reminder_time": None},
    {"name": "Journal", "category": "Mindfulness", "target": 1, "unit": "entry", "color": "#ec4899", "reminder_enabled": True, "reminder_time": "21:30"},
    {"name": "Walk 10,000 steps", "category": "Fitness", "target": 10000, "unit": "steps", "color": "#14b8a6", "reminder_enabled": False, "reminder_time": None},
    {"name": "Practice a skill", "category": "Learning", "target": 30, "unit": "minutes", "color": "#a78bfa", "reminder_enabled": True, "reminder_time": "18:00"},
    {"name": "Screen-free time", "category": "Mindfulness", "target": 60, "unit": "minutes", "color": "#ef4444", "reminder_enabled": True, "reminder_time": "21:00"},
]


def seed_starter_habits(db: Session, user_id: int) -> None:
    existing_names = set(db.scalars(select(Habit.name).where(Habit.user_id == user_id)))
    missing_habits = [
        Habit(user_id=user_id, **habit)
        for habit in STARTER_HABITS
        if habit["name"] not in existing_names
    ]
    if missing_habits:
        db.add_all(missing_habits)
        db.commit()


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register(request: Request, payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=payload.name.strip(), email=str(payload.email).lower(), password_hash=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    seed_starter_habits(db, user.id)
    return AuthResponse(access_token=create_access_token(user.id), user=UserResponse.model_validate(user))


@router.post("/login", response_model=AuthResponse)
@limiter.limit("10/minute")
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    seed_starter_habits(db, user.id)
    return AuthResponse(access_token=create_access_token(user.id), user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return user


@router.patch("/me", response_model=UserResponse)
def update_me(payload: ProfileUpdateRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    user.name = payload.name.strip()
    db.commit()
    db.refresh(user)
    return user