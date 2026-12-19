// lib/reminders.js - how many days until the next payment due date.
// `now` is a parameter so tests can pass a fixed date.
export function daysUntilDue(dueDay, now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let due = new Date(now.getFullYear(), now.getMonth(), dueDay);
  if (due < startOfToday) due = new Date(now.getFullYear(), now.getMonth() + 1, dueDay);
  return { days: Math.round((due - startOfToday) / 86400000), date: due };
}