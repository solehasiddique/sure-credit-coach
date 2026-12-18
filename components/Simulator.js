"use client";

import { useRef, useState } from "react";
import { scoreFactors, utilisationPct } from "../lib/rules";
import { logEvent } from "../lib/track";

const STATUS = {
  good: { label: "Good", badge: "bg-green-100 text-green-800" },
  needs_work: { label: "Needs work", badge: "bg-amber-100 text-amber-800" },
  critical: { label: "Critical", badge: "bg-red-100 text-red-800" },
};

export default function Simulator({ profile }) {
  const [pay, setPay] = useState(0); // the rupees the user imagines paying
  const logged = useRef(false); // log simulator_used only once per visit

  // Nothing to simulate without a card or without a balance
  if (!(profile.cardLimit > 0) || profile.cardBalance <= 0) return null;

  const newBalance = profile.cardBalance - pay;
  const pct = Math.round(utilisationPct(newBalance, profile.cardLimit));
  // Reuse the real rules engine with the changed balance
  const factor = scoreFactors({ ...profile, cardBalance: newBalance }).find(
    (f) => f.id === "utilisation"
  );
  const target = Math.floor(profile.cardBalance - 0.3 * profile.cardLimit) + 1;

  function onSlide(e) {
    if (!logged.current) {
      logged.current = true;
      logEvent("simulator_used");
    }
    setPay(Number(e.target.value));
  }

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">What if I pay down my card?</h2>
      <p className="mt-1 text-sm text-slate-600">Drag the slider to see utilisation change.</p>

      <input
        type="range"
        min="0"
        max={profile.cardBalance}
        step="1"
        value={pay}
        onChange={onSlide}
        className="mt-4 w-full"
      />
      <p className="mt-1 text-sm">
        You pay: <strong>₹{pay.toLocaleString("en-IN")}</strong>
      </p>

      <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 p-3">
        <div>
          <p className="text-sm text-slate-600">New utilisation</p>
          <p className="text-2xl font-bold">{pct}%</p>
          <p className="text-xs text-slate-500">
            Balance ₹{newBalance.toLocaleString("en-IN")} of ₹{profile.cardLimit.toLocaleString("en-IN")}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS[factor.status].badge}`}>
          {STATUS[factor.status].label}
        </span>
      </div>

      {factor.status !== "good" && (
        <p className="mt-2 text-xs text-slate-500">
          Paying at least ₹{target.toLocaleString("en-IN")} gets you below 30%.
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500">
        This changes one factor only and does not predict a score.
      </p>
    </section>
  );
}