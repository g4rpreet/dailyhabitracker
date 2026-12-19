from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.habit import Habit, HabitLog
from app.models.user import User
from app.schemas.habit import HabitCreate, HabitLogRequest, HabitResponse, HabitUpdate

router = APIRouter(prefix="/api/habits", tags=["habits"])


@router.get("", response_model=list[HabitResponse])
def list_habits(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Habit).where(Habit.user_id == user.id).order_by(Habit.id)).all()


@router.post("", response_model=HabitResponse, status_code=status.HTTP_201_CREATED)
def create_habit(payload: HabitCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    habit = Habit(user_id=user.id, **payload.model_dump())
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


@router.patch("/{habit_id}", response_model=HabitResponse)
def update_habit(habit_id: int, payload: HabitUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(habit, key, value)
    db.commit()
    db.refresh(habit)
    return habit


@router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(habit_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    db.delete(habit)
    db.commit()


@router.put("/{habit_id}/log")
def set_habit_log(habit_id: int, payload: HabitLogRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    log = db.scalar(select(HabitLog).where(HabitLog.habit_id == habit_id, HabitLog.log_date == payload.date))
    if log:
        log.completed = payload.completed
        log.progress = payload.progress
    else:
        log = HabitLog(habit_id=habit_id, log_date=payload.date, completed=payload.completed, progress=payload.progress)
        db.add(log)
    db.commit()
    db.refresh(log)
    return {"habit_id": habit_id, "date": log.log_date.isoformat(), "completed": log.completed, "progress": log.progress}


@router.get("/{habit_id}/logs")
def list_habit_logs(habit_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    habit = db.scalar(select(Habit).where(Habit.id == habit_id, Habit.user_id == user.id))
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    logs = db.scalars(select(HabitLog).where(HabitLog.habit_id == habit_id).order_by(HabitLog.log_date)).all()
    return [{"date": log.log_date.isoformat(), "completed": log.completed, "progress": log.progress} for log in logs]