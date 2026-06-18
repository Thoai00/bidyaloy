// lib/api/services/auth.ts
// Authentication service.
// Mock: wraps demoCredentials (localStorage session).
// Real API: POST /auth/login → { token, user } and store in session.

import { USE_MOCK, API_BASE } from "../config";
import {
  authenticate, createSession, clearSession, getSession,
  DemoUser, Session,
} from "@/lib/auth/demoCredentials";

export interface LoginPayload { email: string; password: string }

export interface AuthResponse {
  token: string;
  user: {
    id:         string;
    name:       string;
    email:      string;
    role:       string;
    schoolName: string;
    isExaminer: boolean;
  };
}

export const authService = {
  /**
   * Sign in. Mock: validates against DEMO_USERS and writes localStorage session.
   * Real API: POST /auth/login → stores JWT in session.
   */
  login: async (payload: LoginPayload): Promise<Session> => {
    if (USE_MOCK) {
      const user: DemoUser | null = authenticate(payload.email, payload.password);
      if (!user) throw new Error("Invalid email or password");
      return createSession(user);
    }

    const data = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then<AuthResponse>(r => {
      if (!r.ok) throw new Error("Invalid credentials");
      return r.json();
    });

    // Build a compatible Session with the JWT token attached
    const session: Session & { token: string } = {
      email:       data.user.email,
      name:        data.user.name,
      schoolName:  data.user.schoolName,
      primaryRole: data.user.role as Session["primaryRole"],
      panels:      [],            // server should return the allowed panels
      isExaminer:  data.user.isExaminer,
      activePanel: data.user.role as Session["primaryRole"],
      loginAt:     new Date().toISOString(),
      token:       data.token,
    };
    localStorage.setItem("bidyaloy-session", JSON.stringify(session));
    return session;
  },

  /** Sign out — clears local session and, when live, invalidates the token. */
  logout: async (): Promise<void> => {
    if (!USE_MOCK) {
      const session = getSession();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const token = (session as any)?.token as string | undefined;
      if (token) {
        await fetch(`${API_BASE}/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => { /* best-effort */ });
      }
    }
    clearSession();
  },

  /** Returns the current session from localStorage (client-side only). */
  getSession,
};
