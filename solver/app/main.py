from fastapi import FastAPI, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from .db import Base, engine, get_db
from .models import Course as CourseModel, Section as SectionModel
from .schemas import (
    CourseCreate, CourseOut,
    SectionCreate, SectionOut,
    GenerateRequest
)
from .solver import generate_schedules
from strawberry.fastapi import GraphQLRouter
from .graphql_schema import schema
from fastapi import HTTPException
from .db import SessionLocal
from .models import Course as CourseModel, Section as SectionModel

# Create tables on startup (simple for dev)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Schedulr API")

graphql_app = GraphQLRouter(schema)
app.include_router(graphql_app, prefix="/graphql")
# CORS (allow local Next.js, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

# ------- Courses -------
@app.post("/courses", response_model=CourseOut)
def create_course(payload: CourseCreate, db: Session = Depends(get_db)):
    row = CourseModel(code=payload.code, title=payload.title)
    db.add(row); db.commit(); db.refresh(row)
    return row

@app.get("/courses", response_model=List[CourseOut])
def list_courses(db: Session = Depends(get_db)):
    return db.query(CourseModel).all()

# ------- Sections -------
@app.post("/sections", response_model=SectionOut)
def create_section(payload: SectionCreate, db: Session = Depends(get_db)):
    row = SectionModel(**payload.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return row

@app.get("/sections", response_model=List[SectionOut])
def list_sections(courseId: Optional[int] = Query(None), db: Session = Depends(get_db)):
    q = db.query(SectionModel)
    if courseId is not None:
        q = q.filter(SectionModel.courseId == courseId)
    return q.all()

# ------- Generate Schedules -------
@app.post("/generate")
def generate(req: GenerateRequest, db: Session = Depends(get_db)):
    # If explicit sections not provided, load from DB via courseIds
    sections = req.sections
    if not sections and req.courseIds:
        rows = db.query(SectionModel).filter(SectionModel.courseId.in_(req.courseIds)).all()
        sections = [SectionOut.model_validate(r) for r in rows]
    elif not sections:
        sections = []

    sols = generate_schedules(sections, req.preferences)
    return {"schedules": sols}



@app.post("/demo/seed")
def demo_seed():
    db = SessionLocal()
    try:
        # Create two demo courses if not present
        if not db.query(CourseModel).filter(CourseModel.id == 1).first():
            db.add(CourseModel(id=1, code="CS131", title="Programming Languages"))
        if not db.query(CourseModel).filter(CourseModel.id == 2).first():
            db.add(CourseModel(id=2, code="CS161", title="Algorithms"))
        db.commit()

        # Create a few sections if not present (Mon/Tue for C1, Wed for C2)
        def ensure_section(courseId, days, start, end, building=None, room=None):
            exists = (db.query(SectionModel)
                        .filter(SectionModel.courseId==courseId,
                                SectionModel.days==days,
                                SectionModel.start==start,
                                SectionModel.end==end)
                        .first())
            if not exists:
                db.add(SectionModel(courseId=courseId, days=days, start=start, end=end,
                                    building=building, room=room))

        # days bitmask: Mon=1, Tue=2, Wed=4, Thu=8, Fri=16
        ensure_section(1, 1, "09:00", "10:00", "Boelter", "3400")  # Mon C1
        ensure_section(1, 2, "09:00", "10:00")                      # Tue C1
        ensure_section(2, 4, "09:30", "10:30", "Math", "210")       # Wed C2

        db.commit()
        return {"ok": True}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()

