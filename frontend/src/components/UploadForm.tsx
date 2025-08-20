'use client';
import { useState } from "react";

type Section = { id:number; courseId:number; days:number; start:string; end:string; building?:string; room?:string; };
type Prefs = { earliestStart?: string; latestEnd?: string; noFridays?: boolean };
export default function UploadForm({
  onGenerate, loading
}: { onGenerate: (payload:{sections:Section[];preferences:Prefs})=>Promise<void>, loading:boolean }) {
  const [json, setJson] = useState<string>(JSON.stringify({
    sections: [
      { id: 1, courseId: 1, days: 1, start: "09:00", end: "10:00", building: "Boelter", room: "3400" }, // Mon
      { id: 2, courseId: 1, days: 2, start: "09:00", end: "10:00" },                                   // Tue
      { id: 3, courseId: 2, days: 4, start: "09:30", end: "10:30" }                                    // Wed
    ],
    preferences: { earliestStart: "08:00", latestEnd: "18:00", noFridays: false }
  }, null, 2));

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">Sections JSON</label>
      <textarea
        className="w-full h-48 border rounded p-2"
        value={json}
        onChange={e=>setJson(e.target.value)}
      />
      <button
        className="px-4 py-2 rounded bg-black text-white disabled:opacity-60"
        disabled={loading}
        onClick={async ()=>{
          try {
            const payload = JSON.parse(json);
            await onGenerate(payload);
          } catch (e) {
            alert("Invalid JSON");
          }
        }}
      >
        {loading ? "Generating…" : "Generate Schedules"}
      </button>
    </div>
  );
}
