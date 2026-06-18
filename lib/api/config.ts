// lib/api/config.ts
// Set NEXT_PUBLIC_API_URL in .env.local to point at your real backend.
// When the variable is absent the app falls back to mock data — no network calls.

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const USE_MOCK  = !API_BASE;
