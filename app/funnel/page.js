"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getEvents } from "../../lib/track";

// [event name, label shown, the step it is measured against (null = first step)]
const STEPS = [
  ["form_viewed", "Viewed the form", null],
  ["form_started", "Started the form", "form_viewed"],
  ["form_completed", "Finished the form", "form_viewed"],
  ["diagnosis_viewed", "Viewed diagnosis", "form_completed"],
  ["plan_viewed", "Viewed action plan", "diagnosis_viewed"],
  ["simulator_used", "Used the simulator", "plan_viewed"],
  ["action_completed", "Completed an action", "plan_viewed"],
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

  // How many times one event happened
  const countOf = (name) => events.filter((e) => e.name === name).length;

  const rows = STEPS.map(([name, label, from]) => {
    const count = countOf(name);
    const base = from ? countOf(from) : 0;
    // No percentage for the first step, or when the step before it has zero.
    // Capped at 100: counts are events, so repeats can push a step above its base.
    const rate =
      from && base > 0 ? Math.min(100, Math.round((count / base) * 100)) : null;
    const drop = rate !== null ? 100 - rate : null;
    const fromLabel = from ? STEPS.find((s) => s[0] === from)[1] : null;
    return { label, count, rate, drop, fromLabel };
  });
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Funnel (demo)</h1>
      <p className="mb-4 mt-1 text-slate-600">
        How many times each step happened in this browser, how many continued,
        and how many dropped off.
      </p>

      <ul className="space-y-3">
        {rows.map((r) => (
          <li
            key={r.label}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="flex justify-between text-sm">
              <span>{r.label}</span>
              <span className="font-medium">{r.count}</span>
            </div>
            <div className="mt-2 h-2 rounded bg-slate-100">
              <div
                className="h-2 rounded bg-blue-600"
                style={{ width: `${(r.count / max) * 100}%` }}
              />
            </div>
            {r.rate !== null && (
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <span className="font-medium text-green-700">
                  ↑ {r.rate}% continued
                </span>
                <span className="font-medium text-red-600">
                  ↓ {r.drop}% dropped off
                </span>
                <span className="text-slate-500">from: {r.fromLabel}</span>
              </div>
            )}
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
        These counts come from one browser, so this is a demo of what we would
        measure. A real product would send events to a server, with consent, and
        count unique users once per step.
      </p>

      <Link
        href="/progress"
        className="mt-6 inline-block font-medium text-blue-600 underline"
      >
        Back to progress
      </Link>
    </main>
  );
}