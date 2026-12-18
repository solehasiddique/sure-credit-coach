// lib/rules.js  -  the "brain" of the app. Pure functions: data in, data out.
// No React, no browser, no storage. That is why it is easy to test and explain.
// NOTE: these thresholds and weights are SIMPLIFIED assumptions, not the bureau formula.

export const WEIGHTS = { payment: 35, utilisation: 30, age: 15, enquiries: 10, mix: 10 };

// How bad is each status? Used for ranking: priority = weight x severity.
export const SEVERITY = { good: 0, needs_work: 1, critical: 2 };

// balance / limit as a percentage. Returns null when there is no card (can't divide by 0).
export function utilisationPct(balance, limit) {
  if (!limit || limit <= 0) return null;
  return (balance / limit) * 100;
}

// Turns the user's profile into five factor results.
// profile = { score, cardLimit, cardBalance, emiCount, missedPayments, enquiries, creditAgeYears }
export function scoreFactors(p) {
  const util = utilisationPct(p.cardBalance, p.cardLimit);
  const hasCard = p.cardLimit > 0;
  const hasLoan = p.emiCount > 0;

  // 1. Payment history: missed payments in the last 12 months
  const payment =
    p.missedPayments === 0 ? ["good", "No missed payments in the last 12 months."]
    : p.missedPayments === 1 ? ["needs_work", "1 missed payment in the last 12 months."]
    : ["critical", `${p.missedPayments} missed payments in the last 12 months.`];

  // 2. Utilisation: below 30 good, 30-50 (inclusive) needs work, above 50 critical
  let utilisation;
  if (util === null) utilisation = ["good", "No credit card, so utilisation does not apply."];
  else {
    const u = Math.round(util);
    utilisation =
      util < 30 ? ["good", `You use ${u}% of your card limit, below the 30% guideline.`]
      : util <= 50 ? ["needs_work", `You use ${u}% of your card limit, above the 30% guideline.`]
      : ["critical", `You use ${u}% of your card limit, well above the 30% guideline.`];
  }

  // 3. Credit age in years: 5+ good, 2 to under 5 needs work, under 2 critical
  const age =
    p.creditAgeYears >= 5 ? ["good", `Your credit history is ${p.creditAgeYears} years old.`]
    : p.creditAgeYears >= 2 ? ["needs_work", `Your credit history is ${p.creditAgeYears} years old, still fairly young.`]
    : ["critical", `Your credit history is only ${p.creditAgeYears} years old.`];

  // 4. Enquiries in the last 6 months: 0-2 good, 3-4 needs work, 5+ critical
  const enquiries =
    p.enquiries <= 2 ? ["good", `${p.enquiries} credit enquiries in 6 months.`]
    : p.enquiries <= 4 ? ["needs_work", `${p.enquiries} credit enquiries in 6 months.`]
    : ["critical", `${p.enquiries} credit enquiries in 6 months, which is a lot.`];

  // 5. Credit mix: both card and loan good, one type needs work, none critical
  const mix =
    hasCard && hasLoan ? ["good", "You have both a card and a loan/EMI."]
    : hasCard || hasLoan ? ["needs_work", `You only have ${hasCard ? "a card" : "a loan/EMI"}.`]
    : ["critical", "You have no card or loan on record."];

  const raw = { payment, utilisation, age, enquiries, mix };
  const labels = {
    payment: "Payment history", utilisation: "Credit utilisation",
    age: "Credit age", enquiries: "Recent enquiries", mix: "Credit mix",
  };

  return Object.keys(raw).map((id) => ({
    id, label: labels[id], weight: WEIGHTS[id],
    status: raw[id][0], reason: raw[id][1],
  }));
}

// Plain-words advice per factor. Impact is a RANGE or timeline, never a promised score.
function actionFor(f, p) {
  switch (f.id) {
    case "payment":
      return { text: "Turn on auto-pay for at least the minimum due on every card and EMI, so no payment is missed.",
               effort: "Low", timeline: "Effect builds over 3 to 6 months of on-time payments." };
    case "utilisation": {
      const x = Math.floor(p.cardBalance - 0.3 * p.cardLimit) + 1; // just over balance - 0.3 x limit
      return { text: `Pay down at least ₹${x.toLocaleString("en-IN")} on your card to get below 30% utilisation.`,
               effort: "Medium", timeline: "Likely to help within 1 to 2 billing cycles.", amount: x };
    }
    case "age":
      return { text: "Keep your oldest card or loan account open and active. Closing it shortens your history.",
               effort: "Low", timeline: "Only time improves this, over years." };
    case "enquiries":
      return { text: "Avoid new loan or card applications for the next few months.",
               effort: "Low", timeline: "Enquiries matter less after about 6 months." };
    case "mix":
      return { text: "Do not take credit just for the mix. A healthy mix will build naturally as you take a home or car loan.",
               effort: "Low", timeline: "Gradual, over a year or more." };
  }
}

// Ranks factors that are not Good. priority = weight x severity, highest first.
export function buildPlan(factors, profile) {
  return factors
    .filter((f) => SEVERITY[f.status] > 0)
    .map((f) => ({ ...f, priority: f.weight * SEVERITY[f.status], ...actionFor(f, profile) }))
    .sort((a, b) => b.priority - a.priority || b.weight - a.weight);
}
