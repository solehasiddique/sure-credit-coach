"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadProfile } from "../../lib/storage";
import { logEvent } from "../../lib/track";
import { scoreFactors } from "../../lib/rules";

const STATUS = {
  good: {
    label: "Good",
    badge: "bg-green-100 text-green-800",
    border: "border-green-300",
  },
  needs_work: {
    label: "Needs work",
    badge: "bg-amber-100 text-amber-800",
    border: "border-amber-300",
  },
  critical: {
    label: "Critical",
    badge: "bg-red-100 text-red-800",
    border: "border-red-300",
  },
};

// Semicircle gauge. Score range 300-900 is mapped to 0-100% of the arc.
function Gauge({ score }) {
  const pct = Math.min(Math.max((score - 300) / 600, 0), 1) * 100;
  const color = score < 600 ? "#dc2626" : score < 700 ? "#d97706" : "#16a34a";
  const arc = "M 20 100 A 80 80 0 0 1 180 100";
  return (
    <div className="text-center">
      <svg viewBox="0 0 200 115" className="mx-auto w-64">
        <path
          d={arc}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d={arc}
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${pct} 100`}
        />
        <text
          x="100"
          y="92"
          textAnchor="middle"
          fontSize="34"
          fontWeight="700"
          fill="#0f172a"
        >
          {score}
        </text>
      </svg>
      <p className="text-xs text-slate-500">Your score (range 300 to 900)</p>
    </div>
  );
}

export default function Diagnosis() {
  // undefined = still loading, null = nothing saved, object = the profile
  const [profile, setProfile] = useState(undefined);

  useEffect(() => {
    setProfile(loadProfile());
    logEvent("diagnosis_viewed");
  }, []);

  if (profile === undefined) return <main className="p-6">Loading...</main>;

  if (profile === null)
    return (
      <main className="mx-auto max-w-lg p-6">
        <p>No profile found yet.</p>
        <Link
          href="/"
          className="mt-3 inline-block font-medium text-blue-600 underline"
        >
          Go back and enter your details
        </Link>
      </main>
    );

  const factors = scoreFactors(profile);

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Your diagnosis</h1>
      <p className="mb-4 mt-1 text-slate-600">
        What is helping and hurting your score.
      </p>

      <Gauge score={profile.score} />

      <ul className="mt-6 space-y-3">
        {factors.map((f) => (
          <li
            key={f.id}
            className={`rounded-lg border bg-white p-4 ${STATUS[f.status].border}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{f.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[f.status].badge}`}
              >
                {STATUS[f.status].label}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{f.reason}</p>
          </li>
        ))}
      </ul>

      <Link
        href="/plan"
        className="mt-6 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center font-medium text-white"
      >
        See my action plan
      </Link>
      <Link
        href="/"
        className="mt-4 inline-block font-medium text-blue-600 underline"
      >
        Edit my details
      </Link>

      <p className="mt-6 text-xs text-slate-500">
        Demo data, simplified rules. This is not the bureau formula and no score
        increase is promised.
      </p>
    </main>
  );
}
