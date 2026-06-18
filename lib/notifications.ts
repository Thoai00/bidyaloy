// lib/notifications.ts — role-specific notification builder functions

import { Student, Notice, attendancePct } from "@/lib/data/schoolData";

export type NotifType = "warning" | "alert" | "urgent" | "info" | "success";

export interface NotificationItem {
  id:    string;
  type:  NotifType;
  title: string;
  body:  string;
  time?: string;
}

const short = (s: string, max = 90) =>
  s.length > max ? s.slice(0, max) + "…" : s;

// ── Principal / Vice-Principal ────────────────────────────────────────────────
export function buildAdminNotifications(
  students: Student[],
  notices:  Notice[],
): NotificationItem[] {
  const items: NotificationItem[] = [];

  const pending = students.reduce((acc, s) => {
    if (s.ct1       !== null && !s.ct1Published)         acc++;
    if (s.halfYearly !== null && !s.halfYearlyPublished) acc++;
    if (s.final     !== null && !s.finalPublished)       acc++;
    return acc;
  }, 0);
  if (pending > 0)
    items.push({ id: "pending-results", type: "warning",
      title: `${pending} Result${pending > 1 ? "s" : ""} Awaiting Publication`,
      body:  "Students are waiting for their marks to be made visible." });

  const lowAtt = students.filter(s => attendancePct(s) < 75).length;
  if (lowAtt > 0)
    items.push({ id: "low-attendance", type: "alert",
      title: `${lowAtt} Student${lowAtt > 1 ? "s" : ""} Below 75% Attendance`,
      body:  "These students require immediate follow-up." });

  const feeDue = students.filter(s => s.feeStatus !== "paid").length;
  if (feeDue > 0)
    items.push({ id: "fee-dues", type: "info",
      title: `${feeDue} Student${feeDue > 1 ? "s" : ""} with Outstanding Fees`,
      body:  "Coordinate with the accounts department for collection." });

  notices.filter(n => n.urgent).forEach(n =>
    items.push({ id: `notice-${n.id}`, type: "urgent",
      title: n.title, body: short(n.content), time: n.date }));

  return items;
}

// ── Class Teacher ─────────────────────────────────────────────────────────────
export function buildClassTeacherNotifications(
  myStudents: Student[],
  notices:    Notice[],
  isExaminer: boolean,
): NotificationItem[] {
  const items: NotificationItem[] = [];

  const lowAtt = myStudents.filter(s => attendancePct(s) < 75).length;
  if (lowAtt > 0)
    items.push({ id: "class-low-att", type: "alert",
      title: `${lowAtt} Class Student${lowAtt > 1 ? "s" : ""} Below 75% Attendance`,
      body:  "Notify their guardians and flag to the principal." });

  if (isExaminer) {
    const noMarks = myStudents.filter(s => s.ct1 === null).length;
    if (noMarks > 0)
      items.push({ id: "marks-pending", type: "warning",
        title: `CT-1 Marks Not Uploaded for ${noMarks} Student${noMarks > 1 ? "s" : ""}`,
        body:  "You have examiner authority — please enter the marks." });
  }

  const feeDue = myStudents.filter(s => s.feeStatus !== "paid").length;
  if (feeDue > 0)
    items.push({ id: "class-fees", type: "info",
      title: `${feeDue} Student${feeDue > 1 ? "s" : ""} with Unpaid Fees`,
      body:  "Remind guardians about outstanding fee payments." });

  notices.filter(n => n.urgent).forEach(n =>
    items.push({ id: `notice-${n.id}`, type: "urgent",
      title: n.title, body: short(n.content), time: n.date }));

  return items;
}

// ── Teacher ───────────────────────────────────────────────────────────────────
export function buildTeacherNotifications(
  myStudents: Student[],
  notices:    Notice[],
  isExaminer: boolean,
): NotificationItem[] {
  const items: NotificationItem[] = [];

  if (isExaminer) {
    const noMarks = myStudents.filter(s => s.ct1 === null).length;
    if (noMarks > 0)
      items.push({ id: "teacher-marks", type: "warning",
        title: `CT-1 Marks Pending for ${noMarks} Student${noMarks > 1 ? "s" : ""}`,
        body:  "You have examiner authority — please upload marks now." });
  }

  notices.filter(n => n.urgent).forEach(n =>
    items.push({ id: `notice-${n.id}`, type: "urgent",
      title: n.title, body: short(n.content), time: n.date }));

  return items;
}

// ── Accountant ────────────────────────────────────────────────────────────────
export function buildAccountantNotifications(
  students: Student[],
): NotificationItem[] {
  const items: NotificationItem[] = [];

  const overdue = students.filter(s => s.feeStatus === "due");
  if (overdue.length > 0) {
    const total = overdue.reduce((a, s) => a + s.feeDue, 0);
    items.push({ id: "overdue-fees", type: "alert",
      title: `${overdue.length} Student${overdue.length > 1 ? "s" : ""} Overdue on Fees`,
      body:  `Total outstanding: ৳${total.toLocaleString()}. Action required.` });
  }

  const partial = students.filter(s => s.feeStatus === "partial");
  if (partial.length > 0)
    items.push({ id: "partial-fees", type: "warning",
      title: `${partial.length} Partial Payment${partial.length > 1 ? "s" : ""} Pending`,
      body:  "Follow up with guardians for the remaining balance." });

  return items;
}

// ── Student ───────────────────────────────────────────────────────────────────
export function buildStudentNotifications(
  student: Student | undefined,
  notices: Notice[],
): NotificationItem[] {
  if (!student) return [];
  const items: NotificationItem[] = [];

  const pct = attendancePct(student);
  if (pct < 75)
    items.push({ id: "student-att", type: "alert",
      title: `Attendance Warning — ${pct}%`,
      body:  "Your attendance is below the 75% minimum. Contact your class teacher." });

  if (student.ct1 !== null && student.ct1Published)
    items.push({ id: "ct1-result", type: "success",
      title: "CT-1 Result Published",
      body:  `Your marks: ${student.ct1}/30. View in My Results.` });

  if (student.halfYearly !== null && student.halfYearlyPublished)
    items.push({ id: "hy-result", type: "success",
      title: "Half-Yearly Result Published",
      body:  `Your marks: ${student.halfYearly}/100. View in My Results.` });

  if (student.feeStatus !== "paid")
    items.push({ id: "student-fee", type: "warning",
      title: `Fee Due — ৳${student.feeDue}`,
      body:  "Please clear your outstanding fees at the accounts office." });

  notices
    .filter(n => n.urgent && (n.targetRoles.includes("students") || n.targetRoles.includes("all staff")))
    .forEach(n =>
      items.push({ id: `notice-${n.id}`, type: "urgent",
        title: n.title, body: short(n.content), time: n.date }));

  return items;
}

// ── Guardian ──────────────────────────────────────────────────────────────────
export function buildGuardianNotifications(
  ward:    Student | undefined,
  notices: Notice[],
): NotificationItem[] {
  if (!ward) return [];
  const items: NotificationItem[] = [];

  const pct = attendancePct(ward);
  if (pct < 75)
    items.push({ id: "ward-att", type: "alert",
      title: `${ward.name}'s Attendance: ${pct}%`,
      body:  "Below the 75% minimum. Please contact the school immediately." });

  if (ward.feeStatus !== "paid")
    items.push({ id: "ward-fee", type: "warning",
      title: `Fee Due — ৳${ward.feeDue}`,
      body:  `${ward.name} has outstanding fees. Visit the accounts office.` });

  if (ward.ct1 !== null && ward.ct1Published)
    items.push({ id: "ward-ct1", type: "success",
      title: `${ward.name}'s CT-1 Result Published`,
      body:  `Marks: ${ward.ct1}/30. View full report in "My Ward".` });

  notices
    .filter(n => n.urgent && (n.targetRoles.includes("guardians") || n.targetRoles.includes("all staff")))
    .forEach(n =>
      items.push({ id: `notice-${n.id}`, type: "urgent",
        title: n.title, body: short(n.content), time: n.date }));

  return items;
}
