// lib/api/client.ts
// Thin fetch wrapper.  Reads the JWT token from the session (added by real auth).
// All service modules call this — never fetch() directly.

import { API_BASE } from "./config";
import { getSession } from "@/lib/auth/demoCredentials";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const session  = getSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  // When real auth is wired, the Session will carry a JWT token.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const token = (session as any)?.token as string | undefined;
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`[${res.status}] ${method} ${path}: ${msg}`);
  }

  // 204 No Content has no body
  return res.status === 204 ? (undefined as T) : (res.json() as Promise<T>);
}

export const http = {
  get:    <T>(path: string)               => request<T>("GET",    path),
  post:   <T>(path: string, b: unknown)   => request<T>("POST",   path, b),
  put:    <T>(path: string, b: unknown)   => request<T>("PUT",    path, b),
  patch:  <T>(path: string, b: unknown)   => request<T>("PATCH",  path, b),
  delete: <T>(path: string)               => request<T>("DELETE", path),
};
