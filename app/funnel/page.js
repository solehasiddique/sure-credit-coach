"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getEvents } from "../../lib/track";

// The steps of the journey, in order: [event name, label shown]
const STEPS = [
  ["form_viewed", "Viewed the form"],
  ["form_started", "Started the form"],
  ["form_completed", "Finished the form"],
  ["diagnosis_viewed", "Viewed diagnosis"],
  ["plan_viewed", "Viewed action plan"],
  ["simulator_used", "Used the simulator"],
  ["action_completed", "Completed an action"],
];

export default function Funnel() {
  // undefined = still loading, otherwise the list of events
  const [events, setEvents] = useState(undefined);

  useEffect(() => {
    setEvents(getEvents());
  }, []);

  function clearData() {
    try {
      localStorage.removeItem("scs_events");
    } catch {}
    setEvents([]);
  }

  if (events === undefined) return <main className="p-6">Loading...</main>;

  const counts = STEPS.map(([name, label]) => ({
    label,
    count: events.filter((e) => e.name === name).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.count));

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Funnel (demo)</h1>
      <p className="mb-4 mt-1 text-slate-600">
        How many times each step happened in this browser.
      </p>

      <ul className="space-y-3">
        {counts.map((c) => (
          <li key={c.label} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex justify-between text-sm">
              <span>{c.label}</span>
              <span className="font-medium">{c.count}</span>
            </div>
            <div className="mt-2 h-2 rounded bg-slate-100">
              <div
                className="h-2 rounded bg-blue-600"
                style={{ width: `${(c.count / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={clearData}
        className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
      >
        Clear demo data
      </button>

      <p className="mt-4 text-xs text-slate-500">
        These counts come from one browser, so this is a demo of what we would measure. A real
        product would send events to a server or analytics tool, with consent, and count unique
        users.
      </p>

      <Link href="/progress" className="mt-6 inline-block font-medium text-blue-600 underline">
        Back to progress
      </Link>
    </main>
  );
}