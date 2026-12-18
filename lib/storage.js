// lib/storage.js - save/load the user's profile in the browser (localStorage).
// try/catch because localStorage can be blocked or empty; the app must not crash.
const KEY = "scs_profile";

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {}
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
