from datetime import date

from pydantic import BaseModel, Field


class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(default="Health", max_length=50)
    color: str = Field(default="#8b5cf6", max_length=20)
    target: int = Field(default=1, ge=1, le=100000)
    unit: str = Field(default="times", max_length=30)
    reminder_time: str | None = Field(default=None, max_length=5)
    reminder_enabled: bool = False


class HabitUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    category: str | None = Field(default=None, max_length=50)
    color: str | None = Field(default=None, max_length=20)
    target: int | None = Field(default=None, ge=1, le=100000)
    unit: str | None = Field(default=None, max_length=30)
    reminder_time: str | None = None
    reminder_enabled: bool | None = None


class HabitResponse(HabitCreate):
    id: int

    model_config = {"from_attributes": True}


class HabitLogRequest(BaseModel):
    date: date
    completed: bool
    progress: int = Field(default=0, ge=0)