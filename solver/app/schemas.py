from pydantic import BaseModel
from typing import Optional, List

class CourseCreate(BaseModel):
    code: str
    title: str

class CourseOut(BaseModel):
    id: int
    code: str
    title: str
    class Config: from_attributes = True

class SectionCreate(BaseModel):
    courseId: int
    days: int
    start: str
    end: str
    building: Optional[str] = None
    room: Optional[str] = None

class SectionOut(BaseModel):
    id: int
    courseId: int
    days: int
    start: str
    end: str
    building: Optional[str] = None
    room: Optional[str] = None
    class Config: from_attributes = True

class Preferences(BaseModel):
    earliestStart: Optional[str] = None
    latestEnd: Optional[str] = None
    noFridays: Optional[bool] = False

class GenerateRequest(BaseModel):
    sections: Optional[List[SectionOut]] = None
    courseIds: Optional[List[int]] = None
    preferences: Preferences = Preferences()
