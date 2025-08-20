from app.models import Section, Preferences
from app.solver import generate_schedules

def S(id, cid, days, start, end):
    return Section(id=id, courseId=cid, days=days, start=start, end=end)

def test_simple():
    sections = [
        S(1, 101, 1, "09:00", "10:00"), # Mon
        S(2, 101, 2, "09:00", "10:00"), # Tue
        S(3, 102, 1, "09:30", "10:30"), # Mon (conflicts with 1)
        S(4, 102, 4, "09:30", "10:30"), # Wed (ok with 1)
    ]
    res = generate_schedules(sections, Preferences())
    ids = set(res[0]["sectionIds"])
    assert ids in (set([2,3]), set([1,4]))
