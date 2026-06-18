// lib/auth/demoCredentials.ts
// ─── Demo credentials with multi-role support ──────────────────────────────
// Roles:
//   - principal           (top role; can grant Examiner authority to anyone)
//   - vice_principal      (deputy; can also act as Examiner if granted)
//   - class_teacher       (a Teacher who manages a specific class)
//   - teacher             (base role; can also be Examiner if granted)
//   - accountant          (finance only)
//   - student             (view-only)
//   - guardian            (views own child's data)
//
// Examiner is NOT a separate user — it's an authority/permission flag.
// Principal grants this to teachers / class teachers / vice-principal.
//
// Panel switcher: when a user has multiple roles (e.g. Class Teacher + Examiner),
// they can switch between panels without logging out.

export type Role =
  | "principal"
  | "vice_principal"
  | "class_teacher"
  | "teacher"
  | "accountant"
  | "student"
  | "guardian";

export interface Panel {
  role: Role;
  label: string;
  labelBn: string;
  path: string;
}

export interface DemoUser {
  email: string;
  password: string;
  name: string;
  schoolName: string;
  primaryRole: Role;
  // panels lists all panels this user can access — for the panel switcher
  panels: Panel[];
  // isExaminer flag — examiner is a permission, not a panel
  isExaminer: boolean;
}

// ─── DEMO ACCOUNTS ──────────────────────────────────────────────────────────
// All passwords are: bidyaloy123
export const DEMO_USERS: DemoUser[] = [
  // ── PRINCIPAL ── Can do everything; has Examiner authority by default
  {
    email: "principal@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Md. Anisur Rahman",
    schoolName: "Dhaka Model School",
    primaryRole: "principal",
    isExaminer: true,
    panels: [
      { role: "principal",      label: "Principal Panel",       labelBn: "প্রধান শিক্ষক প্যানেল",   path: "/dashboard/principal" },
      { role: "class_teacher",  label: "Class Teacher Panel",   labelBn: "শ্রেণি শিক্ষক প্যানেল",    path: "/dashboard/class-teacher" },
      { role: "teacher",        label: "Teacher Panel",         labelBn: "শিক্ষক প্যানেল",          path: "/dashboard/teacher" },
      { role: "accountant",     label: "Accounts Panel",        labelBn: "অ্যাকাউন্টস প্যানেল",      path: "/dashboard/accountant" },
    ],
  },
  // ── VICE-PRINCIPAL ── Can be granted Examiner; can swap to Teacher view
  {
    email: "vice@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Nasrin Akhter",
    schoolName: "Dhaka Model School",
    primaryRole: "vice_principal",
    isExaminer: true, // granted by Principal
    panels: [
      { role: "vice_principal", label: "Vice-Principal Panel",  labelBn: "সহকারী প্রধান প্যানেল",     path: "/dashboard/vice-principal" },
      { role: "class_teacher",  label: "Class Teacher Panel",   labelBn: "শ্রেণি শিক্ষক প্যানেল",    path: "/dashboard/class-teacher" },
      { role: "teacher",        label: "Teacher Panel",         labelBn: "শিক্ষক প্যানেল",          path: "/dashboard/teacher" },
    ],
  },
  // ── CLASS TEACHER ── A Teacher with class-teacher authority + examiner granted
  {
    email: "classteacher@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Salma Khatun",
    schoolName: "Dhaka Model School",
    primaryRole: "class_teacher",
    isExaminer: true, // granted by Principal
    panels: [
      { role: "class_teacher",  label: "Class Teacher Panel",   labelBn: "শ্রেণি শিক্ষক প্যানেল",    path: "/dashboard/class-teacher" },
      { role: "teacher",        label: "Teacher Panel",         labelBn: "শিক্ষক প্যানেল",          path: "/dashboard/teacher" },
    ],
  },
  // ── TEACHER ── Base role; with Examiner authority granted
  {
    email: "teacher@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Abdul Karim",
    schoolName: "Dhaka Model School",
    primaryRole: "teacher",
    isExaminer: true, // granted by Principal
    panels: [
      { role: "teacher",        label: "Teacher Panel",         labelBn: "শিক্ষক প্যানেল",          path: "/dashboard/teacher" },
    ],
  },
  // ── ACCOUNTANT ── Finance only
  {
    email: "accountant@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Rashida Begum",
    schoolName: "Dhaka Model School",
    primaryRole: "accountant",
    isExaminer: false,
    panels: [
      { role: "accountant",     label: "Accounts Panel",        labelBn: "অ্যাকাউন্টস প্যানেল",      path: "/dashboard/accountant" },
    ],
  },
  // ── STUDENT ──
  {
    email: "student@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Rafiq Ahmed",
    schoolName: "Dhaka Model School",
    primaryRole: "student",
    isExaminer: false,
    panels: [
      { role: "student",        label: "Student Panel",         labelBn: "শিক্ষার্থী প্যানেল",        path: "/dashboard/student" },
    ],
  },
  // ── GUARDIAN ──
  {
    email: "guardian@bidyaloy.academy",
    password: "bidyaloy123",
    name: "Fatema Begum",
    schoolName: "Dhaka Model School",
    primaryRole: "guardian",
    isExaminer: false,
    panels: [
      { role: "guardian",       label: "Guardian Panel",        labelBn: "অভিভাবক প্যানেল",          path: "/dashboard/guardian" },
    ],
  },
];

// ─── Authenticate ───────────────────────────────────────────────────────────
export function authenticate(email: string, password: string): DemoUser | null {
  const user = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
  );
  return user || null;
}

// ─── Session ────────────────────────────────────────────────────────────────
const SESSION_KEY = "bidyaloy-session";

export interface Session {
  email: string;
  name: string;
  schoolName: string;
  primaryRole: Role;
  panels: Panel[];
  isExaminer: boolean;
  activePanel: Role;
  loginAt: string;
}

export function createSession(user: DemoUser): Session {
  const session: Session = {
    email: user.email,
    name: user.name,
    schoolName: user.schoolName,
    primaryRole: user.primaryRole,
    panels: user.panels,
    isExaminer: user.isExaminer,
    activePanel: user.primaryRole, // start on primary role's panel
    loginAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function updateActivePanel(role: Role): void {
  const session = getSession();
  if (!session) return;
  session.activePanel = role;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

export function hasAccessTo(role: Role): boolean {
  const session = getSession();
  if (!session) return false;
  return session.panels.some((p) => p.role === role);
}