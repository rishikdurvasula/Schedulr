from typing import List
from .schemas import SectionOut, Preferences

def _to_minutes(hhmm: str) -> int:
    h, m = map(int, hhmm.split(":"))
    return h*60 + m

def _conflict(a: SectionOut, b: SectionOut) -> bool:
    if (a.days & b.days) == 0:
        return False
    return not (_to_minutes(a.end) <= _to_minutes(b.start) or _to_minutes(b.end) <= _to_minutes(a.start))

def generate_schedules(sections: List[SectionOut], prefs: Preferences, beam_width=3, max_solutions=3):
    # filter by prefs
    filtered = []
    for s in sections:
        if prefs.noFridays and (s.days & 16):    # Fri=16
            continue
        if prefs.earliestStart and _to_minutes(s.start) < _to_minutes(prefs.earliestStart):
            continue
        if prefs.latestEnd and _to_minutes(s.end) > _to_minutes(prefs.latestEnd):
            continue
        filtered.append(s)

    # group by courseId
    from collections import defaultdict
    by_course = defaultdict(list)
    for s in filtered: by_course[s.courseId].append(s)
    order = sorted(by_course.keys(), key=lambda k: len(by_course[k]))
    if not order: return []

    solutions = []
    beam = [[]]  # partial selections

    for cid in order:
        next_beam = []
        for partial in beam:
            for cand in by_course[cid]:
                if all(not _conflict(cand, p) for p in partial):
                    next_beam.append(partial + [cand])

        # compact day span heuristic
        def score(sel):
            if not sel: return 1e9
            starts = [_to_minutes(s.start) for s in sel]
            ends = [_to_minutes(s.end) for s in sel]
            return (max(ends) - min(starts)) + len(sel)
        next_beam.sort(key=score)
        beam = next_beam[:beam_width]
        if not beam: break

    for sel in beam:
        if len(sel) == len(order):
            solutions.append({"sectionIds": [s.id for s in sel]})
            if len(solutions) >= max_solutions: break
    return solutions
