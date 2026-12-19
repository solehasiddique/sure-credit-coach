"use client"; // this page uses state and the browser, so it runs in the browser

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sampleProfile } from "../lib/sampleProfile";
import { saveProfile, loadProfile } from "../lib/storage";
import { logEvent } from "../lib/track";

const FIELDS = [
  { key: "score", label: "Credit score", hint: "Between 300 and 900" },
  {
    key: "cardLimit",
    label: "Credit card limit (₹)",
    hint: "Enter 0 if you have no card",
  },
  {
    key: "cardBalance",
    label: "Current card balance (₹)",
    hint: "What you owe on the card right now",
  },
  { key: "emiCount", label: "Active loans / EMIs", hint: "Enter 0 if none" },
  {
    key: "missedPayments",
    label: "Missed payments, last 12 months",
    hint: "Card or EMI payments",
  },
  {
    key: "enquiries",
    label: "Credit enquiries, last 6 months",
    hint: "Times you applied for a loan or card",
  },
  {
    key: "creditAgeYears",
    label: "Age of your oldest account (years)",
    hint: "Decimals are fine, e.g. 2.5",
  },
];

export default function Home() {
  const router = useRouter();
  const started = useRef(false); // remembers whether we already logged form_started
  const [values, setValues] = useState(() =>
    Object.fromEntries(FIELDS.map((f) => [f.key, ""])),
  );
  const [error, setError] = useState("");

  // Runs once in the browser after the page loads (localStorage does not exist on the server).
  // Logs that the form was seen, then prefills from the saved profile if there is one.
  useEffect(() => {
    logEvent("form_viewed");
    const saved = loadProfile();
    if (saved) {
      setValues(
        Object.fromEntries(
          FIELDS.map((f) => [
            f.key,
            saved[f.key] === undefined ? "" : String(saved[f.key]),
          ]),
        ),
      );
    }
  }, []);

  function onChange(key, value) {
    if (!started.current) {
      started.current = true;
      logEvent("form_started");
    }
    setValues({ ...values, [key]: value });
  }

  function finish(profile) {
    if (!started.current) {
      started.current = true;
      logEvent("form_started");
    }
    saveProfile(profile);
    logEvent("form_completed");
    router.push("/diagnosis");
  }

  function onSubmit(e) {
    e.preventDefault();
    const profile = {};
    for (const f of FIELDS) {
      const n = Number(values[f.key]);
      if (values[f.key].trim() === "" || Number.isNaN(n) || n < 0) {
        setError(`Please enter a valid number for "${f.label}".`);
        return;
      }
      profile[f.key] = n;
    }
    if (profile.score < 300 || profile.score > 900) {
      setError("Credit score should be between 300 and 900.");
      return;
    }
    if (profile.cardBalance > profile.cardLimit) {
      setError("Card balance cannot be higher than the card limit.");
      return;
    }
    setError("");
    finish(profile);
  }

  function loadSample() {
    finish(sampleProfile);
  }

  return (
    <main className="mx-auto max-w-lg p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Credit Score Coach</h1>
      <p className="mt-1 text-slate-600">
        See what is hurting your score and what to do first.
      </p>

      <button
        type="button"
        onClick={loadSample}
        className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white"
      >
        Use sample profile
      </button>

      <p className="my-4 text-center text-sm text-slate-500">
        or enter your own numbers
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        {FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="block text-sm font-medium">{f.label}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={values[f.key]}
              onChange={(e) => onChange(f.key, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            />
            <span className="text-xs text-slate-500">{f.hint}</span>
          </label>
        ))}

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white"
        >
          Show my diagnosis
        </button>
      </form>

      <p className="mt-6 text-xs text-slate-500">
        Demo only: you enter the numbers yourself, no credit bureau data is
        used. The scoring rules are simplified and this app never promises a
        score increase.
      </p>
    </main>
  );
}
