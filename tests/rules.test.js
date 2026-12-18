import test from "node:test";
import assert from "node:assert/strict";
import { scoreFactors, buildPlan, utilisationPct } from "../lib/rules.js";
import { sampleProfile } from "../lib/sampleProfile.js";

const st = (p) => Object.fromEntries(scoreFactors(p).map((f) => [f.id, f.status]));
const base = { score: 700, cardLimit: 100000, cardBalance: 10000, emiCount: 1, missedPayments: 0, enquiries: 1, creditAgeYears: 6 };

test("good profile: everything good, empty plan", () => {
  assert.deepEqual(Object.values(st(base)), Array(5).fill("good"));
  assert.equal(buildPlan(scoreFactors(base), base).length, 0);
});

test("sample profile: statuses and ranking", () => {
  assert.deepEqual(st(sampleProfile), { payment: "needs_work", utilisation: "critical", age: "needs_work", enquiries: "needs_work", mix: "good" });
  const plan = buildPlan(scoreFactors(sampleProfile), sampleProfile);
  assert.deepEqual(plan.map((a) => a.id), ["utilisation", "payment", "age", "enquiries"]); // 60, 35, 15, 10
  assert.equal(plan[0].amount, 42001); // 72000 - 0.3*100000
});

test("poor profile: critical everywhere", () => {
  const p = { ...base, cardBalance: 90000, missedPayments: 3, enquiries: 6, creditAgeYears: 1 };
  const s = st(p);
  assert.equal(s.payment, "critical"); assert.equal(s.utilisation, "critical");
  assert.equal(s.age, "critical"); assert.equal(s.enquiries, "critical");
});

test("edge: boundaries 30% and 50% are Needs work", () => {
  assert.equal(st({ ...base, cardBalance: 30000 }).utilisation, "needs_work");
  assert.equal(st({ ...base, cardBalance: 50000 }).utilisation, "needs_work");
  assert.equal(st({ ...base, cardBalance: 50001 }).utilisation, "critical");
  assert.equal(st({ ...base, cardBalance: 29999 }).utilisation, "good");
});

test("edge: no card, no loan -> no divide by zero, mix critical", () => {
  const p = { ...base, cardLimit: 0, cardBalance: 0, emiCount: 0 };
  assert.equal(utilisationPct(0, 0), null);
  assert.equal(st(p).utilisation, "good");
  assert.equal(st(p).mix, "critical");
});
