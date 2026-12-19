"use client";
import Simulator from "../../components/Simulator";
import { useEffect, useState } from "react";
import Link from "next/link";
import { loadProfile } from "../../lib/storage";
import { logEvent } from "../../lib/track";
import { scoreFactors, buildPlan, SEVERITY } from "../../lib/rules";

const STATUS = {
  needs_work: { label: "Needs work", badge: "bg-amber-100 text-amber-800" },
  critical: { label: "Critical", badge: "bg-red-100 text-red-800" },
};

export default function Plan() {
  // undefined = still loading, null = nothing saved, object = the profile
  const [profile, setProfile] = useState(undefined);

  useEffect(() => {
    setProfile(loadProfile());
    logEvent("plan_viewed");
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

  const plan = buildPlan(scoreFactors(profile), profile);

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Your action plan</h1>
      <p className="mb-4 mt-1 text-slate-600">
        Do these in order, starting at the top.
      </p>

      {plan.length === 0 ? (
        <div className="rounded-lg border border-green-300 bg-white p-4">
          <p className="font-medium">Nothing urgent.</p>
          <p className="mt-1 text-sm text-slate-600">
            All five factors look good. Keep paying every bill on time and keep
            your card balance low.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {plan.map((a, i) => (
            <li
              key={a.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">
                  {i + 1}. {a.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[a.status].badge}`}
                >
                  {STATUS[a.status].label}
                </span>
              </div>
              <p className="mt-2">{a.text}</p>
              <p className="mt-2 text-sm text-slate-600">
                Effort: {a.effort} · {a.timeline}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Why this rank: weight {a.weight} × severity {SEVERITY[a.status]}{" "}
                = {a.priority}
              </p>
            </li>
          ))}
        </ol>
      )}
      <Simulator profile={profile} />
      <Link
        href="/progress"
        className="mt-6 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center font-medium text-white"
      >
        Track my progress
      </Link>
      <Link
        href="/diagnosis"
        className="mt-6 inline-block font-medium text-blue-600 underline"
      >
        Back to diagnosis
      </Link>

      <p className="mt-6 text-xs text-slate-500">
        Timelines are estimates from simplified rules, not the bureau formula.
        No score increase is promised.
      </p>
    </main>
  );
}
