// lib/track.js - logs simple product events (name + time) to localStorage.
// Later we count them to show a funnel: how many started, finished, viewed the plan.
const KEY = "scs_events";

export function logEvent(name) {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    list.push({ name, at: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export function getEvents() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
