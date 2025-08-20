from sqlalchemy import Column, Integer, String
from .db import Base

# Simple models to start (expand later)
class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    code = Column(String, nullable=False)     # e.g., "CS131"
    title = Column(String, nullable=False)    # e.g., "Programming Languages"

class Section(Base):
    __tablename__ = "sections"
    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    courseId = Column(Integer, nullable=False, index=True)
    days = Column(Integer, nullable=False)    # bitmask: Mon=1 Tue=2 Wed=4 Thu=8 Fri=16
    start = Column(String, nullable=False)    # "HH:MM"
    end = Column(String, nullable=False)
    building = Column(String, nullable=True)
    room = Column(String, nullable=True)
