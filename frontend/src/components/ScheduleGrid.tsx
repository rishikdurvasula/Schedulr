'use client';

type SectionAny = {
  id?: number | string;
  courseId: number | string;
  start: string;  // "HH:MM"
  end: string;    // "HH:MM"
  // supports BOTH:
  days: number | string[];
  building?: string;
  room?: string;
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const bit = (i: number) => 1 << i;
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

// grid bounds & scale
const DAY_START = 8 * 60;       // 08:00
const DAY_END = 20 * 60;        // 20:00
const PX_PER_MIN = 0.6;         // 1 minute = 0.6 px (tweak to taste)

// normalize: does section occur on day column i?
function occursOnDay(s: SectionAny, dayIndex: number): boolean {
  if (Array.isArray(s.days)) {
    const label = DAYS[dayIndex];
    return s.days.includes(label);
  }
  // number bitmask
  return (Number(s.days) & bit(dayIndex)) !== 0;
}

const COLORS = ["indigo", "emerald", "amber", "rose", "sky"];

export default function ScheduleGrid({
  schedule,
  scale = 1,
}: {
  schedule: { name?: string; sections: SectionAny[] };
  scale?: number;
}) {
  const height = (DAY_END - DAY_START) * PX_PER_MIN * scale;
  const hours = Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, i) => 8 + i);

  return (
    <div className="rounded-2xl border bg-white shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-lg">{schedule.name ?? "Schedule"}</h2>
        <span className="text-xs text-gray-500">
          {Math.max(1, schedule.sections.length)} section{schedule.sections.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-3">
        {DAYS.map((label, dayIdx) => (
          <div
            key={label}
            className="relative rounded-lg border bg-gray-50/70 overflow-hidden"
            style={{ minHeight: height }}
          >
            {/* hour lines */}
            {hours.map((h, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 border-t border-dashed border-gray-200"
                style={{ top: (i * 60) * PX_PER_MIN * scale }}
              >
                <span className="absolute left-1 -translate-y-1/2 text-[10px] text-gray-400 bg-gray-50/80 px-1">
                  {h}:00
                </span>
              </div>
            ))}
            <div className="sticky top-0 bg-gradient-to-b from-gray-50/90 to-transparent p-2">
              <div className="text-sm font-medium text-gray-700">{label}</div>
            </div>

            {(schedule.sections || [])
              .filter(s => occursOnDay(s, dayIdx))
              .map((s, idx) => {
                const top = (toMin(s.start) - DAY_START) * PX_PER_MIN * scale;
                const height = (toMin(s.end) - toMin(s.start)) * PX_PER_MIN * scale;
                const color = COLORS[(Number(s.courseId) ?? idx) % COLORS.length];
                return (
                  <div
                    key={`${s.id ?? `${s.courseId}-${s.start}`}-${dayIdx}`}
                    className={`absolute left-2 right-2 rounded-lg border shadow-sm ring-1
                                bg-${color}-100/80 ring-${color}-200 hover:ring-${color}-400 transition`}
                    style={{ top, height }}
                    title={`C${s.courseId} ${s.start}-${s.end}`}
                  >
                    <div className="p-2">
                      <div className={`text-xs font-semibold text-${color}-900`}>
                        C{s.courseId} • {s.start}-{s.end}
                      </div>
                      {(s.building || s.room) && (
                        <div className={`text-[10px] text-${color}-800/80`}>
                          {[s.building, s.room].filter(Boolean).join(" ")}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}
