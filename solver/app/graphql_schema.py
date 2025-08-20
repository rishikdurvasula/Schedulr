import strawberry
from typing import List, Optional
from strawberry.types import Info
from sqlalchemy.orm import Session

from .db import get_db
from .models import Course as CourseModel, Section as SectionModel
from .schemas import Preferences, SectionOut
from .solver import generate_schedules

# ---------- GraphQL Types ----------
@strawberry.type
class Course:
    id: int
    code: str
    title: str

@strawberry.type
class Section:
    id: int
    courseId: int
    days: int
    start: str
    end: str
    building: Optional[str]
    room: Optional[str]

@strawberry.type
class Schedule:
    id: str
    name: str
    sections: List[Section]

@strawberry.type
class GenerateResult:
    schedules: List[Schedule]
    tookMs: int

@strawberry.input
class PrefsInput:
    earliestStart: Optional[str] = None
    latestEnd: Optional[str] = None
    noFridays: Optional[bool] = False

@strawberry.input
class GenerateInput:
    courseIds: Optional[List[int]] = None
    # (optional for future) sections: Optional[List[SectionInput]] = None
    prefs: Optional[PrefsInput] = None

# ---------- Helpers ----------
def to_section_type(row: SectionModel) -> Section:
    return Section(
        id=row.id, courseId=row.courseId, days=row.days,
        start=row.start, end=row.end, building=row.building, room=row.room
    )

# ---------- Root Query & Mutation ----------
@strawberry.type
class Query:
    @strawberry.field
    def courses(self, info: Info) -> List[Course]:
        db: Session = next(get_db())
        rows = db.query(CourseModel).all()
        return [Course(id=r.id, code=r.code, title=r.title) for r in rows]

    @strawberry.field
    def sections(self, info: Info, courseId: int) -> List[Section]:
        db: Session = next(get_db())
        rows = db.query(SectionModel).filter(SectionModel.courseId == courseId).all()
        return [to_section_type(r) for r in rows]

    @strawberry.field
    def health(self) -> bool:
        return True

@strawberry.type
class Mutation:
    @strawberry.mutation
    def generate(self, info: Info, input: GenerateInput) -> GenerateResult:
        import time
        db: Session = next(get_db())

        # pull sections by courseIds
        rows = db.query(SectionModel).filter(SectionModel.courseId.in_(input.courseIds or [])).all()
        sections = [SectionOut.model_validate(r) for r in rows]

        prefs = Preferences(
            earliestStart=(input.prefs.earliestStart if input.prefs else None),
            latestEnd=(input.prefs.latestEnd if input.prefs else None),
            noFridays=(input.prefs.noFridays if input.prefs else False),
        )

        from time import perf_counter
        t0 = perf_counter()
        sols = generate_schedules(sections, prefs)
        took_ms = int((perf_counter() - t0) * 1000)
        # build schedules with expanded Section objects
        built = []
        for i, s in enumerate(sols):
            sec_map = {r.id: r for r in rows}
            expanded = [to_section_type(sec_map[sid]) for sid in s["sectionIds"] if sid in sec_map]
            built.append(Schedule(id=f"tmp-{i}", name=f"Schedule {i+1}", sections=expanded))

        return GenerateResult(schedules=built, tookMs=took_ms)

schema = strawberry.Schema(query=Query, mutation=Mutation)
