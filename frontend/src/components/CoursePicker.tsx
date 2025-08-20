'use client';
import { useState } from "react";

export default function CoursePicker({ onChange }:{ onChange:(ids:number[])=>void }) {
  const [text, setText] = useState("1,2"); // default demo

  return (
    <div className="rounded-2xl border bg-white shadow-sm p-4 space-y-2">
      <h3 className="font-medium">Courses</h3>
      <input
        className="w-full rounded-lg border px-3 py-2"
        placeholder="e.g., 1,2,3"
        value={text}
        onChange={e=>{
          setText(e.target.value);
          const ids = e.target.value.split(",").map(s=>parseInt(s.trim(),10)).filter(Boolean);
          onChange(ids);
        }}
      />
      <p className="text-xs text-gray-500">Enter course IDs (from your DB seed). Autocomplete coming later.</p>
    </div>
  );
}
