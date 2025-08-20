'use client';
import { useState } from "react";

export type Prefs = { earliestStart?: string; latestEnd?: string; noFridays?: boolean };

export default function PreferencesForm({ onSubmit, loading }:{
  onSubmit:(prefs:Prefs)=>void; loading:boolean;
}) {
  const [earliestStart, setES] = useState("08:00");
  const [latestEnd, setLE] = useState("18:00");
  const [noFri, setNF] = useState(false);

  return (
    <div className="rounded-2xl border bg-white shadow-sm p-4 space-y-3">
      <h3 className="font-medium">Preferences</h3>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col text-sm">
          <span className="text-gray-600 mb-1">Earliest start</span>
          <input className="rounded-lg border px-3 py-2" type="time" value={earliestStart} onChange={e=>setES(e.target.value)} />
        </label>
        <label className="flex flex-col text-sm">
          <span className="text-gray-600 mb-1">Latest end</span>
          <input className="rounded-lg border px-3 py-2" type="time" value={latestEnd} onChange={e=>setLE(e.target.value)} />
        </label>
      </div>
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={noFri} onChange={e=>setNF(e.target.checked)} />
        <span>No Friday classes</span>
      </label>
      <div>
        <button
          onClick={()=>onSubmit({ earliestStart, latestEnd, noFridays: noFri })}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-black text-white disabled:opacity-60"
        >
          {loading ? "Generating…" : "Generate"}
        </button>
      </div>
    </div>
  );
}
