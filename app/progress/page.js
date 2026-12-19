"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { loadProfile, readKey, writeKey } from "../../lib/storage";
import { logEvent } from "../../lib/track";
import { scoreFactors, buildPlan } from "../../lib/rules";
import { daysUntilDue } from "../../lib/reminders";

// Today's date as YYYY-MM-DD in the user's local time zone
const today = () => new Date().toLocaleDateString("en-CA");
const short = (d) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Progress() {
  // undefined = still loading, null = nothing saved, object = the profile
  const [profile, setProfile] = useState(undefined);
  const [done, setDone] = useState([]); // ids of actions the user ticked
  const [scores, setScores] = useState([]); // [{ date, score }]
  const [dueDay, setDueDay] = useState(""); // payment due day of month
  const [newScore, setNewScore] = useState("");
  const [scoreError, setScoreError] = useState("");

  useEffect(() => {
    const p = loadProfile();
    let list = readKey("scs_scores", []);
    if (p && list.length === 0) {
      list = [{ date: today(), score: p.score }]; // first point of the trend
      writeKey("scs_scores", list);
    }
    setProfile(p);
    setDone(readKey("scs_done", []));
    setDueDay(readKey("scs_due_day", ""));
    setScores(list);
  }, []);

  function toggle(id) {
    const next = done.includes(id)
      ? done.filter((d) => d !== id)
      : [...done, id];
    setDone(next);
    writeKey("scs_done", next);
    if (next.includes(id)) logEvent("action_completed");
  }

  function onDueDay(e) {
    const v = e.target.value;
    setDueDay(v);
    const n = Number(v);
    if (Number.isInteger(n) && n >= 1 && n <= 28) writeKey("scs_due_day", n);
  }

  function addScore(e) {
    e.preventDefault();
    const n = Number(newScore);
    if (newScore.trim() === "" || !Number.isInteger(n) || n < 300 || n > 900) {
      setScoreError("Enter a whole number between 300 and 900.");
      return;
    }
    setScoreError("");
    const next = [...scores, { date: today(), score: n }];
    setScores(next);
    writeKey("scs_scores", next);
    setNewScore("");
  }
  function startOver() {
    if (
      !window.confirm(
        "Clear your profile, checklist, scores and reminder from this browser?",
      )
    )
      return;
    ["scs_profile", "scs_done", "scs_scores", "scs_due_day"].forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
    window.location.href = "/";
  }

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
  const doneCount = plan.filter((a) => done.includes(a.id)).length;

  const dueNum = Number(dueDay);
  const dueValid = Number.isInteger(dueNum) && dueNum >= 1 && dueNum <= 28;
  const next = dueValid ? daysUntilDue(dueNum) : null;

  const data = scores.map((s) => ({
    label: short(new Date(s.date + "T00:00:00")),
    score: s.score,
  }));

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Your progress</h1>
      <p className="mb-4 mt-1 text-slate-600">
        Tick off actions, set a reminder, track your score.
      </p>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Your checklist</h2>
        {plan.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Nothing to fix right now. Keep your habits steady.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-slate-600">
              {doneCount} of {plan.length} done
            </p>
            <ul className="mt-3 space-y-3">
              {plan.map((a) => (
                <li key={a.id}>
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={done.includes(a.id)}
                      onChange={() => toggle(a.id)}
                      className="mt-1 h-5 w-5"
                    />
                    <span
                      className={
                        done.includes(a.id) ? "text-slate-400 line-through" : ""
                      }
                    >
                      {a.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Payment reminder (simulated)</h2>
        <label className="mt-2 block text-sm">
          Day of the month your EMI or card payment is due (1 to 28)
          <input
            type="number"
            min="1"
            max="28"
            value={dueDay}
            onChange={onDueDay}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
          />
        </label>
        {next && (
          <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm">
            <p className="font-medium">
              {next.days === 0
                ? "Your payment is due today."
                : `Your payment is due in ${next.days} day${next.days === 1 ? "" : "s"} (${short(next.date)}).`}
            </p>
            <p className="mt-1 text-slate-600">
              Paying on time protects your payment history, the factor we weight
              most.
            </p>
          </div>
        )}
        <p className="mt-2 text-xs text-slate-500">
          Simulated: a real version would send this by SMS or WhatsApp.
        </p>
      </section>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Your score over time</h2>
        {data.length < 2 && (
          <p className="mt-1 text-sm text-slate-600">
            Add another score later to see a trend.
          </p>
        )}
        <div className="mt-3 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="label" fontSize={12} />
              <YAxis
                domain={["dataMin - 20", "dataMax + 20"]}
                fontSize={12}
                width={36}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#2563eb"
                strokeWidth={2}
                dot
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <form onSubmit={addScore} className="mt-3 flex gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="New score"
            value={newScore}
            onChange={(e) => setNewScore(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white"
          >
            Add
          </button>
        </form>
        {scoreError && (
          <p className="mt-2 text-sm font-medium text-red-600">{scoreError}</p>
        )}
        <p className="mt-2 text-xs text-slate-500">
          This chart shows only the scores you enter. It does not show why a
          score changed.
        </p>
      </section>
      <Link
        href="/funnel"
        className="mt-6 block text-sm text-slate-500 underline"
      >
        View funnel (demo)
      </Link>
      <button
        type="button"
        onClick={startOver}
        className="mt-6 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
      >
        Start over (clear my data)
      </button>

      <Link
        href="/plan"
        className="mt-6 inline-block font-medium text-blue-600 underline"
      >
        Back to plan
      </Link>

      <p className="mt-6 text-xs text-slate-500">
        Demo only: data stays in your browser. Simplified rules, and no score
        increase is promised.
      </p>
    </main>
  );
}
