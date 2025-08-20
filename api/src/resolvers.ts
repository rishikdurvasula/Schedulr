import { prisma } from "./context";
import fetch from "node-fetch";

const SOLVER_URL = process.env.SOLVER_URL || "http://localhost:5001";

export const resolvers = {
  Query: {
    sections: (_: any, { courseId }: { courseId: number }) =>
      prisma.section.findMany({ where: { courseId: Number(courseId) } }),
  },
  Mutation: {
    generate: async (_: any, { input }: any) => {
      // Pull all sections for the requested courses
      const sections = await prisma.section.findMany({ where: { courseId: { in: input.courseIds.map((x:string)=>Number(x)) } }});
      const body = { sections, preferences: input.prefs || {} };
      const t0 = Date.now();
      const r = await fetch(`${SOLVER_URL}/generate`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
      });
      const data = await r.json();
      const tookMs = Date.now() - t0;

      // data.schedules is an array of arrays of section ids or full objects
      const schedules = await Promise.all((data.schedules||[]).map(async (sched:any, idx:number)=> {
        const ids = sched.sectionIds as number[];
        const secs = await prisma.section.findMany({ where: { id: { in: ids } }});
        return { id: `tmp-${idx}`, name: `Schedule ${idx+1}`, sections: secs };
      }));
      return { schedules, tookMs };
    },

    saveSchedule: async (_: any, { name, sectionIds }: { name: string, sectionIds: number[] }) => {
      const schedule = await prisma.schedule.create({ data: { name }});
      await prisma.scheduleSection.createMany({
        data: sectionIds.map(id => ({ scheduleId: schedule.id, sectionId: Number(id) }))
      });
      const sections = await prisma.section.findMany({ where: { id: { in: sectionIds.map(Number) } } });
      return { id: schedule.id, name: schedule.name, sections };
    }
  }
};
