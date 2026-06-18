// lib/data/schoolData.ts — Mock school data for demo principal dashboard

export type ClassLevel   = "6" | "7" | "8" | "9" | "10";
export type SectionLabel = "A" | "B";
export type FeeStatus    = "paid" | "due" | "partial";
export type ExamTerm     = "halfTerm" | "fullTerm" | "final";

export interface ExamRole {
  cls:     ClassLevel;
  section: SectionLabel;
  exams:   ExamTerm[];
}

export interface Teacher {
  id:               string;
  name:             string;
  email:            string;
  phone:            string;
  educationMedium:  "Bangla" | "English";
  subjects:         string[];
  classAssignments: { cls: ClassLevel; section: SectionLabel; subject: string }[];
  classTeacherOf:   { cls: ClassLevel; section: SectionLabel } | null;
  isExaminer:          boolean;
  examRoles:           ExamRole[];   // per-section per-term examiner assignments
  canAccessAccount:    boolean;      // can open the accountant panel
  canUploadNotices:    boolean;      // can post school notices
  canBeClassTeacher:   boolean;      // authorised to be assigned as class teacher
  canBeSubjectTeacher: boolean;      // authorised to be assigned as subject teacher
  joinDate:            string;
  qualification:       string;
}

export interface SubjectMark {
  subject:    string;
  ct1:        number | null;   // out of 30
  halfYearly: number | null;   // out of 100
  final:      number | null;   // out of 100
}

export interface YearRecord {
  academicYear:  string;     // e.g. "2021-22"
  cls:           ClassLevel;
  school:        string;     // school name for this year
  ct1:           number;     // out of 30  (aggregate avg)
  halfYearly:    number;     // out of 100 (aggregate avg)
  final:         number;     // out of 100 (aggregate avg)
  attendancePct: number;     // 0–100
  result:        "promoted" | "retained";
  subjects:      SubjectMark[];
}

export interface Student {
  id: string;
  name: string;
  roll: number;
  cls: ClassLevel;
  section: SectionLabel;
  guardianName: string;
  guardianPhone: string;
  feeStatus: FeeStatus;
  feeDue: number;
  feeWaiver:    boolean;
  feeWaiverAmt: number;
  attendance: boolean[]; // 30 days, true = present
  ct1: number | null;        // out of 30
  halfYearly: number | null; // out of 100
  final: number | null;      // out of 100
  ct1Published: boolean;
  halfYearlyPublished: boolean;
  finalPublished: boolean;
  admissionYear:  string;      // year they joined Bidyaloy, e.g. "2021"
  admissionClass: ClassLevel;  // class they were admitted into Bidyaloy
  previousSchool: string;      // school before Bidyaloy (primary or transfer)
  isTransfer:     boolean;     // true = transferred from another secondary school
  pastYears:      YearRecord[];   // completed years (at Bidyaloy only)
  subjectMarks:   SubjectMark[];  // current year subject-wise marks (null = unpublished)
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  joinDate: string;
}

export interface NoticeAttachment {
  name: string;
  type: "pdf" | "image";
  size: string;
}

export interface Notice {
  id:           string;
  title:        string;
  content:      string;
  date:         string;
  targetRoles:  string[];
  urgent:       boolean;
  attachments?: NoticeAttachment[];
  medium?:      string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function att(presentDays: number): boolean[] {
  const days = Array(30).fill(true) as boolean[];
  const absent = 30 - presentDays;
  if (absent <= 0) return days;
  const step = Math.floor(30 / absent);
  for (let i = 0; i < absent; i++) {
    const idx = Math.min(i * step + Math.floor(step / 2), 29);
    days[idx] = false;
  }
  return days;
}

export function attendancePct(student: Student): number {
  const present = student.attendance.filter(Boolean).length;
  return Math.round((present / 30) * 100);
}

// ── Monthly attendance ────────────────────────────────────────────────────────

export interface MonthlyAttendance {
  year:         number;
  month:        number;   // 1–12
  monthLabel:   string;   // "January 2026"
  days:         (boolean | null)[];  // index = day-1; null = weekend/holiday
  presentCount: number;
  workingDays:  number;
}

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export function getMonthlyAttendance(
  s: Student,
  year: number,
  month: number,   // 1–12
): MonthlyAttendance {
  const num        = parseInt(s.id.slice(1));
  const basePct    = attendancePct(s);
  const daysInMth  = new Date(year, month, 0).getDate();
  const days: (boolean | null)[] = [];
  let presentCount = 0;
  let workingDays  = 0;

  for (let d = 1; d <= daysInMth; d++) {
    const dow = new Date(year, month - 1, d).getDay(); // 0=Sun, 6=Sat
    if (dow === 0 || dow === 6) {
      days.push(null);
    } else {
      workingDays++;
      // deterministic: vary by student num + month + day + year
      const seed = ((num * 7 + month * 13 + d * 17 + year * 3) % 100 + 100) % 100;
      const present = seed < basePct;
      days.push(present);
      if (present) presentCount++;
    }
  }

  return { year, month, monthLabel: `${MONTH_NAMES[month - 1]} ${year}`, days, presentCount, workingDays };
}

export function getAcademicMonths(
  admissionYear: number,
  currentYear = 2026,
  currentMonth = 5,
): { year: number; month: number }[] {
  const result: { year: number; month: number }[] = [];
  // Start from January of the year they joined Bidyaloy (or up to 18 months back)
  const startYear  = Math.max(admissionYear, currentYear - 1);
  const startMonth = startYear < currentYear ? 1 : 1;
  for (let y = startYear; y <= currentYear; y++) {
    const mStart = y === startYear ? startMonth : 1;
    const mEnd   = y === currentYear ? currentMonth : 12;
    for (let m = mStart; m <= mEnd; m++) {
      result.push({ year: y, month: m });
    }
  }
  return result;
}

export function getGrade(marks: number, outOf: number): string {
  const pct = (marks / outOf) * 100;
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "A-";
  if (pct >= 50) return "B";
  if (pct >= 40) return "C";
  if (pct >= 33) return "D";
  return "F";
}

export function getStudentsBySection(students: Student[], cls: ClassLevel, section: SectionLabel) {
  return students.filter(s => s.cls === cls && s.section === section);
}

export function getClassTeacher(teachers: Teacher[], cls: ClassLevel, section: SectionLabel): Teacher | undefined {
  return teachers.find(t => t.classTeacherOf?.cls === cls && t.classTeacherOf?.section === section);
}

export function getSubjectTeachers(teachers: Teacher[], cls: ClassLevel, section: SectionLabel) {
  return teachers.filter(t => t.classAssignments.some(a => a.cls === cls && a.section === section));
}

export function yearsInSchool(s: Student): number {
  return s.pastYears.length + 1;
}

export const SUBJECTS: Record<ClassLevel, string[]> = {
  "6":  ["Bangla", "English", "Mathematics", "Science", "Social Studies"],
  "7":  ["Bangla", "English", "Mathematics", "Science", "Social Studies"],
  "8":  ["Bangla", "English", "Mathematics", "Science", "Social Studies"],
  "9":  ["Bangla", "English", "Mathematics", "Physics", "Chemistry"],
  "10": ["Bangla", "English", "Mathematics", "Physics", "Chemistry"],
};

const CLS_ORDER: ClassLevel[] = ["6", "7", "8", "9", "10"];

// ── Admission lookup ──────────────────────────────────────────────────────────
type AdmInfo = { admissionClass: ClassLevel; previousSchool: string; isTransfer: boolean };

const TRANSFER_ADMISSIONS: Record<string, AdmInfo> = {
  "S015": { admissionClass: "7",  previousSchool: "Faridpur Zilla School, Faridpur",         isTransfer: true },
  "S019": { admissionClass: "7",  previousSchool: "Govt. M.U. High School, Jashore",          isTransfer: true },
  "S025": { admissionClass: "7",  previousSchool: "Sunflower Residential School, Comilla",    isTransfer: true },
  "S029": { admissionClass: "7",  previousSchool: "BAF Shaheen College, Chattogram",          isTransfer: true },
  "S035": { admissionClass: "8",  previousSchool: "Rajshahi Collegiate School, Rajshahi",     isTransfer: true },
  "S039": { admissionClass: "8",  previousSchool: "Chittagong Grammar School, Chattogram",    isTransfer: true },
  "S045": { admissionClass: "9",  previousSchool: "DCSA School & College, Dhaka",             isTransfer: true },
  "S048": { admissionClass: "9",  previousSchool: "Govt. High School, Sylhet",                isTransfer: true },
};

const PRIMARY_SCHOOLS = [
  "Bidyaloy Primary Section (Same Campus)",
  "Al-Hera Model Primary School, Dhaka",
  "Sunshine Primary School, Mirpur",
  "Govt. Primary School No. 1, Dhaka",
  "Iqra Model Primary School, Dhaka",
  "Green Valley Primary, Uttara",
  "Nazmul Primary School, Motijheel",
  "Rose Garden Primary, Dhanmondi",
];

function getAdmInfo(id: string, num: number): AdmInfo {
  if (TRANSFER_ADMISSIONS[id]) return TRANSFER_ADMISSIONS[id];
  return {
    admissionClass: "6",
    previousSchool: PRIMARY_SCHOOLS[num % PRIMARY_SCHOOLS.length],
    isTransfer: false,
  };
}

// ── Per-subject mark generator (deterministic) ────────────────────────────────
function makeSubjectMarks(
  num: number, cls: ClassLevel, yearIdx: number, basePct: number,
  published: { ct1: boolean; halfYearly: boolean; final: boolean } = { ct1: true, halfYearly: true, final: true },
): SubjectMark[] {
  return SUBJECTS[cls].map((subject, si) => {
    const sNoise = ((num * (si + 1) * 3 + yearIdx * 7 + si * 5) % 21) - 10;
    const pct    = Math.min(96, Math.max(33, basePct + sNoise));
    const fNoise = ((num * (si + 2) * 5 + yearIdx * 3) % 13) - 6;
    const fPct   = Math.min(96, Math.max(33, pct + fNoise));
    return {
      subject,
      ct1:        published.ct1        ? Math.round((pct  / 100) * 30)  : null,
      halfYearly: published.halfYearly ? Math.round((pct  / 100) * 100) : null,
      final:      published.final      ? Math.round((fPct / 100) * 100) : null,
    };
  });
}

// ── Past-year generator (deterministic, seeded on student num) ────────────────
function makePastYears(
  num:          number,
  cls:          ClassLevel,
  admissionCls: ClassLevel,
  ct1:          number | null,
  school:       string,
): YearRecord[] {
  const curIdx = CLS_ORDER.indexOf(cls);
  const admIdx = CLS_ORDER.indexOf(admissionCls);
  if (curIdx <= admIdx) return [];
  const count   = curIdx - admIdx;
  const basePct = ct1 !== null ? Math.round((ct1 / 30) * 100) : 65;

  return Array.from({ length: count }, (_, i) => {
    const pastCls  = CLS_ORDER[admIdx + i];
    const yearsAgo = count - i;
    const y        = 2025 - yearsAgo;
    const noise    = ((num * 7  + i * 13) % 25) - 12;
    const trend    = (i - count / 2) * 2;
    const pct      = Math.min(96, Math.max(33, basePct + noise + trend));
    const fNoise   = ((num * 3  + i *  5) % 11) - 5;
    const attNoise = ((num * 11 + i *  7) % 17) - 8;
    const attBase  = pct >= 70 ? 86 : pct >= 50 ? 80 : 73;
    const attPct   = Math.min(97, Math.max(58, attBase + attNoise));
    const finalMk  = Math.min(100, Math.max(20, Math.round(((pct + fNoise) / 100) * 100)));
    return {
      academicYear:  `${y}-${String(y + 1).slice(2)}`,
      cls:           pastCls,
      school,
      ct1:           Math.round((pct / 100) * 30),
      halfYearly:    Math.round((pct / 100) * 100),
      final:         finalMk,
      attendancePct: attPct,
      result:        finalMk >= 33 ? "promoted" : "retained",
      subjects:      makeSubjectMarks(num, pastCls, i, pct),
    } satisfies YearRecord;
  });
}

// ── Teachers ─────────────────────────────────────────────────────────────────

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: "T01", name: "Md. Kamal Hossain",
    email: "kamal@bidyaloy.edu.bd", phone: "01711-001001",
    educationMedium: "Bangla",
    subjects: ["Bangla"],
    classAssignments: (["6A","6B","7A","7B","8A","8B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Bangla",
    })),
    classTeacherOf: { cls: "6", section: "A" },
    isExaminer: true, joinDate: "2018-03-15", qualification: "M.A. (Bangla), B.Ed.",
    examRoles: [
      { cls: "6", section: "A", exams: ["halfTerm"] },
      { cls: "6", section: "B", exams: ["halfTerm"] },
    ],
    canAccessAccount: false, canUploadNotices: true, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T02", name: "Nasreen Sultana",
    email: "nasreen@bidyaloy.edu.bd", phone: "01711-001002",
    educationMedium: "English",
    subjects: ["English"],
    classAssignments: (["6A","6B","7A","7B","8A","8B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "English",
    })),
    classTeacherOf: { cls: "7", section: "A" },
    isExaminer: true, joinDate: "2019-01-10", qualification: "M.A. (English), B.Ed.",
    examRoles: [
      { cls: "6", section: "A", exams: ["halfTerm", "fullTerm"] },
      { cls: "7", section: "A", exams: ["halfTerm"] },
    ],
    canAccessAccount: false, canUploadNotices: true, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T03", name: "Ibrahim Khan",
    email: "ibrahim@bidyaloy.edu.bd", phone: "01711-001003",
    educationMedium: "Bangla",
    subjects: ["Mathematics"],
    classAssignments: (["6A","6B","7A","7B","8A","8B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Mathematics",
    })),
    classTeacherOf: { cls: "8", section: "A" },
    isExaminer: true, joinDate: "2017-06-01", qualification: "M.Sc. (Mathematics), B.Ed.",
    examRoles: [
      { cls: "6", section: "A", exams: ["final"] },
      { cls: "8", section: "A", exams: ["fullTerm", "final"] },
    ],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T04", name: "Rajiya Begum",
    email: "rajiya@bidyaloy.edu.bd", phone: "01711-001004",
    educationMedium: "Bangla",
    subjects: ["Science"],
    classAssignments: (["6A","6B","7A","7B","8A","8B","9A","9B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Science",
    })),
    classTeacherOf: { cls: "9", section: "A" },
    isExaminer: false, joinDate: "2020-02-20", qualification: "M.Sc. (Chemistry), B.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T05", name: "Jalal Uddin",
    email: "jalal@bidyaloy.edu.bd", phone: "01711-001005",
    educationMedium: "Bangla",
    subjects: ["Social Studies"],
    classAssignments: (["6A","6B","7A","7B","8A","8B","9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Social Studies",
    })),
    classTeacherOf: { cls: "10", section: "A" },
    isExaminer: false, joinDate: "2016-09-05", qualification: "M.A. (History), B.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: true, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T06", name: "Hosne Ara",
    email: "hosne@bidyaloy.edu.bd", phone: "01711-001006",
    educationMedium: "Bangla",
    subjects: ["Religion"],
    classAssignments: (["6A","6B","7A","7B","8A","8B","9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Religion",
    })),
    classTeacherOf: { cls: "6", section: "B" },
    isExaminer: false, joinDate: "2015-11-20", qualification: "M.A. (Islamic Studies)",
    examRoles: [
      { cls: "6", section: "B", exams: ["halfTerm"] },
    ],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T07", name: "Tariq Aziz",
    email: "tariq@bidyaloy.edu.bd", phone: "01711-001007",
    educationMedium: "English",
    subjects: ["ICT"],
    classAssignments: (["7A","7B","8A","8B","9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "ICT",
    })),
    classTeacherOf: { cls: "7", section: "B" },
    isExaminer: true, joinDate: "2021-03-01", qualification: "B.Sc. (CSE), B.Ed.",
    examRoles: [
      { cls: "7", section: "A", exams: ["halfTerm", "fullTerm", "final"] },
      { cls: "7", section: "B", exams: ["halfTerm", "fullTerm"] },
    ],
    canAccessAccount: true, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T08", name: "Minu Chowdhury",
    email: "minu@bidyaloy.edu.bd", phone: "01711-001008",
    educationMedium: "English",
    subjects: ["Mathematics", "Science"],
    classAssignments: [
      ...["9A","9B","10A","10B"].map(cs => ({ cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Mathematics" })),
      ...["9A","9B","10A","10B"].map(cs => ({ cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Science" })),
    ],
    classTeacherOf: { cls: "8", section: "B" },
    isExaminer: true, joinDate: "2019-07-15", qualification: "M.Sc. (Physics), B.Ed.",
    examRoles: [
      { cls: "8", section: "A", exams: ["halfTerm"] },
      { cls: "8", section: "B", exams: ["halfTerm", "fullTerm", "final"] },
    ],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T09", name: "Asad Rahman",
    email: "asad@bidyaloy.edu.bd", phone: "01711-001009",
    educationMedium: "English",
    subjects: ["English"],
    classAssignments: (["9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "English",
    })),
    classTeacherOf: { cls: "9", section: "B" },
    isExaminer: false, joinDate: "2022-01-10", qualification: "M.A. (English Literature), B.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T10", name: "Sharmin Akter",
    email: "sharmin@bidyaloy.edu.bd", phone: "01711-001010",
    educationMedium: "Bangla",
    subjects: ["Bangla"],
    classAssignments: (["9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Bangla",
    })),
    classTeacherOf: { cls: "10", section: "B" },
    isExaminer: false, joinDate: "2020-11-05", qualification: "M.A. (Bangla), B.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: true, canBeSubjectTeacher: true,
  },
  {
    id: "T11", name: "Sumaiya Akter",
    email: "sumaiya@bidyaloy.edu.bd", phone: "01711-001011",
    educationMedium: "English",
    subjects: ["Physics"],
    classAssignments: (["9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Physics",
    })),
    classTeacherOf: null,
    isExaminer: true, joinDate: "2022-06-01", qualification: "M.Sc. (Physics), B.Ed.",
    examRoles: [
      { cls: "9",  section: "A", exams: ["halfTerm", "fullTerm"] },
      { cls: "10", section: "A", exams: ["halfTerm"] },
    ],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: false, canBeSubjectTeacher: true,
  },
  {
    id: "T12", name: "Milon Hossain",
    email: "milon@bidyaloy.edu.bd", phone: "01711-001012",
    educationMedium: "English",
    subjects: ["Chemistry"],
    classAssignments: (["9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Chemistry",
    })),
    classTeacherOf: null,
    isExaminer: true, joinDate: "2021-08-15", qualification: "M.Sc. (Chemistry), B.Ed.",
    examRoles: [
      { cls: "9",  section: "B", exams: ["halfTerm", "final"] },
      { cls: "10", section: "A", exams: ["fullTerm", "final"] },
      { cls: "10", section: "B", exams: ["halfTerm", "fullTerm", "final"] },
    ],
    canAccessAccount: true, canUploadNotices: false, canBeClassTeacher: false, canBeSubjectTeacher: true,
  },
  {
    id: "T13", name: "Nasima Begum",
    email: "nasima@bidyaloy.edu.bd", phone: "01711-001013",
    educationMedium: "Bangla",
    subjects: ["Physical Education"],
    classAssignments: (["6A","6B","7A","7B","8A","8B","9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Physical Education",
    })),
    classTeacherOf: null,
    isExaminer: false, joinDate: "2018-01-10", qualification: "B.P.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: false, canBeSubjectTeacher: true,
  },
  {
    id: "T14", name: "Rafiqul Islam",
    email: "rafiqul@bidyaloy.edu.bd", phone: "01711-001014",
    educationMedium: "Bangla",
    subjects: ["Agriculture"],
    classAssignments: (["6A","6B","7A","7B","8A","8B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Agriculture",
    })),
    classTeacherOf: null,
    isExaminer: false, joinDate: "2019-09-20", qualification: "B.Sc. (Agriculture), B.Ed.",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: false, canBeSubjectTeacher: true,
  },
  {
    id: "T15", name: "Shaheda Khatun",
    email: "shaheda@bidyaloy.edu.bd", phone: "01711-001015",
    educationMedium: "Bangla",
    subjects: ["Home Science"],
    classAssignments: (["6A","6B","7A","7B","8A","8B","9A","9B","10A","10B"] as const).map(cs => ({
      cls: cs.slice(0, -1) as ClassLevel, section: cs.slice(-1) as SectionLabel, subject: "Home Science",
    })),
    classTeacherOf: null,
    isExaminer: false, joinDate: "2023-02-14", qualification: "M.Sc. (Home Economics)",
    examRoles: [],
    canAccessAccount: false, canUploadNotices: false, canBeClassTeacher: false, canBeSubjectTeacher: true,
  },
];

/** Return the teacher assigned as examiner for a specific term in a class-section */
export function getTermExaminer(
  teachers: Teacher[],
  cls: ClassLevel,
  section: SectionLabel,
  term: ExamTerm,
): Teacher | undefined {
  return teachers.find(t =>
    t.examRoles.some(r => r.cls === cls && r.section === section && r.exams.includes(term)),
  );
}

// ── Students ──────────────────────────────────────────────────────────────────

type SR = [string,string,number,ClassLevel,SectionLabel,string,string,FeeStatus,number,number,number|null,number|null,number|null,boolean,boolean,boolean];

const RAW_STUDENTS: SR[] = [
  // id, name, roll, cls, sec, gname, gphone, feeStatus, feeDue, presentDays, ct1, halfYearly, final, ct1Pub, hyPub, finPub
  ["S001","Arif Ahmed",1,"6","A","Abdul Ahmed","01511-001001","paid",0,27,24,null,null,true,false,false],
  ["S002","Bithi Khatun",2,"6","A","Badrul Khatun","01511-001002","paid",0,25,21,null,null,true,false,false],
  ["S003","Chayon Das",3,"6","A","Chandan Das","01511-001003","paid",0,28,26,null,null,true,false,false],
  ["S004","Dilara Begum",4,"6","A","Dulal Hossain","01511-001004","paid",0,26,19,null,null,true,false,false],
  ["S005","Emon Mia",5,"6","A","Emdad Mia","01511-001005","partial",500,22,17,null,null,true,false,false],

  ["S006","Farhan Islam",1,"6","B","Faruk Islam","01511-001006","paid",0,27,23,null,null,true,false,false],
  ["S007","Golam Mustafa",2,"6","B","Ghulam Rahim","01511-001007","paid",0,29,28,null,null,true,false,false],
  ["S008","Habiba Sultana",3,"6","B","Habibur Rahman","01511-001008","paid",0,25,20,null,null,true,false,false],
  ["S009","Imran Hossain",4,"6","B","Idris Hossain","01511-001009","due",1200,20,15,null,null,true,false,false],
  ["S010","Jasmine Akter",5,"6","B","Jamal Akter","01511-001010","paid",0,28,27,null,null,true,false,false],

  ["S011","Karim Uddin",1,"7","A","Khalil Uddin","01511-001011","paid",0,26,25,null,null,true,false,false],
  ["S012","Laila Nesa",2,"7","A","Latif Ahmed","01511-001012","paid",0,27,22,null,null,true,false,false],
  ["S013","Mamun Khan",3,"7","A","Monir Khan","01511-001013","paid",0,28,27,null,null,true,false,false],
  ["S014","Nadira Begum",4,"7","A","Nurul Begum","01511-001014","paid",0,24,18,null,null,true,false,false],
  ["S015","Omar Faruq",5,"7","A","Osman Faruq","01511-001015","partial",600,23,20,null,null,true,false,false],

  ["S016","Parveen Akter",1,"7","B","Paresh Akter","01511-001016","paid",0,27,24,null,null,true,false,false],
  ["S017","Quayyum Ahmed",2,"7","B","Qamrul Ahmed","01511-001017","paid",0,25,21,null,null,true,false,false],
  ["S018","Rina Begum",3,"7","B","Rahim Begum","01511-001018","paid",0,28,26,null,null,true,false,false],
  ["S019","Sabbir Rahman",4,"7","B","Salim Rahman","01511-001019","due",1000,19,14,null,null,true,false,false],
  ["S020","Tahmina Khatun",5,"7","B","Taher Khatun","01511-001020","paid",0,26,23,null,null,true,false,false],

  ["S021","Usman Ali",1,"8","A","Umar Ali","01511-001021","paid",0,28,26,75,null,true,false,false],
  ["S022","Vahida Begum",2,"8","A","Vashkar Begum","01511-001022","paid",0,25,22,68,null,true,false,false],
  ["S023","Wahid Hossain",3,"8","A","Wali Hossain","01511-001023","paid",0,27,27,83,null,true,false,false],
  ["S024","Xebun Nahar",4,"8","A","Zahir Nahar","01511-001024","paid",0,26,20,61,null,true,false,false],
  ["S025","Yusuf Islam",5,"8","A","Yakub Islam","01511-001025","partial",700,22,18,57,null,true,false,false],

  ["S026","Zahira Begum",1,"8","B","Zahed Begum","01511-001026","paid",0,29,28,88,null,true,false,false],
  ["S027","Abdur Rashid",2,"8","B","Ansar Rashid","01511-001027","paid",0,26,23,72,null,true,false,false],
  ["S028","Bilkis Akter",3,"8","B","Babul Akter","01511-001028","paid",0,27,25,79,null,true,false,false],
  ["S029","Choudhury Hasan",4,"8","B","Chandan Hasan","01511-001029","due",1500,21,17,64,null,true,false,false],
  ["S030","Delwar Hossain",5,"8","B","Daud Hossain","01511-001030","paid",0,25,21,70,null,true,false,false],

  ["S031","Elias Mia",1,"9","A","Emran Mia","01511-001031","paid",0,27,22,71,null,true,true,false],
  ["S032","Farida Khatun",2,"9","A","Farid Khatun","01511-001032","paid",0,26,24,68,null,true,true,false],
  ["S033","Gias Uddin",3,"9","A","Golam Uddin","01511-001033","paid",0,28,26,79,null,true,true,false],
  ["S034","Halima Akter",4,"9","A","Hafiz Akter","01511-001034","partial",800,23,19,58,null,true,true,false],
  ["S035","Ismail Sheikh",5,"9","A","Ibrahim Sheikh","01511-001035","due",2000,20,16,51,null,true,true,false],

  ["S036","Jobayer Ahmed",1,"9","B","Jalal Ahmed","01511-001036","paid",0,27,23,66,null,true,true,false],
  ["S037","Khadija Begum",2,"9","B","Khalid Begum","01511-001037","paid",0,25,21,62,null,true,true,false],
  ["S038","Lutfur Rahman",3,"9","B","Lokman Rahman","01511-001038","paid",0,28,25,77,null,true,true,false],
  ["S039","Meher Nahar",4,"9","B","Mintu Nahar","01511-001039","due",1800,22,17,54,null,true,true,false],
  ["S040","Nazrul Islam",5,"9","B","Nasir Islam","01511-001040","paid",0,26,24,73,null,true,true,false],

  ["S041","Ohid Hossain",1,"10","A","Omar Hossain","01511-001041","paid",0,28,25,74,null,true,true,false],
  ["S042","Parvin Akter",2,"10","A","Paresh Akter","01511-001042","paid",0,27,22,67,null,true,true,false],
  ["S043","Rafiq Ahmed",3,"10","A","Rahim Ahmed","01511-001043","paid",0,26,26,81,null,true,true,false],
  ["S044","Sabina Khatun",4,"10","A","Salim Khatun","01511-001044","partial",1000,23,20,62,null,true,true,false],
  ["S045","Tanvir Islam",5,"10","A","Tariq Islam","01511-001045","due",2500,21,15,55,null,true,true,false],

  ["S046","Ulfat Nahar",1,"10","B","Usman Nahar","01511-001046","paid",0,28,24,72,null,true,true,false],
  ["S047","Vashkar Roy",2,"10","B","Vijoy Roy","01511-001047","paid",0,27,23,68,null,true,true,false],
  ["S048","Wahab Mia",3,"10","B","Wazed Mia","01511-001048","due",2200,22,18,59,null,true,true,false],
  ["S049","Xaher Akter",4,"10","B","Zahir Akter","01511-001049","paid",0,26,21,65,null,true,true,false],
  ["S050","Yasmin Begum",5,"10","B","Yasin Begum","01511-001050","paid",0,25,19,52,null,true,true,false],
];

export const INITIAL_STUDENTS: Student[] = RAW_STUDENTS.map(r => {
  const num     = parseInt(r[0].slice(1));
  const admInfo = getAdmInfo(r[0], num);
  const curIdx  = CLS_ORDER.indexOf(r[3]);
  const admIdx  = CLS_ORDER.indexOf(admInfo.admissionClass);
  return {
    id: r[0], name: r[1], roll: r[2], cls: r[3], section: r[4],
    guardianName: r[5], guardianPhone: r[6],
    feeStatus: r[7], feeDue: r[8],
    feeWaiver:    (num % 5 === 0) || (num % 9 === 1),
    feeWaiverAmt: ((num % 5 === 0) || (num % 9 === 1)) ? [300, 600, 900][num % 3] : 0,
    attendance: att(r[9]),
    ct1: r[10], halfYearly: r[11], final: r[12],
    ct1Published: r[13], halfYearlyPublished: r[14], finalPublished: r[15],
    admissionYear:  String(2025 - (curIdx - admIdx)),
    admissionClass: admInfo.admissionClass,
    previousSchool: admInfo.previousSchool,
    isTransfer:     admInfo.isTransfer,
    pastYears:      makePastYears(num, r[3], admInfo.admissionClass, r[10], "Bidyaloy Academy"),
    subjectMarks:   makeSubjectMarks(
      num, r[3], 99,
      r[10] !== null ? Math.round(((r[10] as number) / 30) * 100) : 65,
      { ct1: r[13] as boolean, halfYearly: r[14] as boolean, final: r[15] as boolean },
    ),
  };
});

// ── Staff ─────────────────────────────────────────────────────────────────────

export const STAFF: Staff[] = [
  { id: "ST01", name: "Rahim Uddin",    role: "Office Clerk",     phone: "01511-002001", joinDate: "2015-01-10" },
  { id: "ST02", name: "Fatema Khatun",  role: "Admin Assistant",  phone: "01511-002002", joinDate: "2018-06-15" },
  { id: "ST03", name: "Sumon Ahmed",    role: "Security Guard",   phone: "01511-002003", joinDate: "2019-03-20" },
  { id: "ST04", name: "Rina Akter",     role: "Library Assistant",phone: "01511-002004", joinDate: "2020-08-01" },
  { id: "ST05", name: "Hasan Peon",     role: "Office Attendant", phone: "01511-002005", joinDate: "2017-11-05" },
];

// ── Notices ───────────────────────────────────────────────────────────────────

export const INITIAL_NOTICES: Notice[] = [
  {
    id: "N001",
    title: "Final Exam Schedule — 2025",
    content: "Final examinations will commence from 1st December 2025. Students must be present 30 minutes before each exam. No mobile phones allowed.",
    date: "2025-11-15",
    targetRoles: ["students", "guardians", "teachers"],
    urgent: true,
  },
  {
    id: "N002",
    title: "Fee Payment Deadline",
    content: "Monthly fees for November must be paid by 10th November. Late payment will incur a ৳200 fine. Contact the accountant's office for queries.",
    date: "2025-11-01",
    targetRoles: ["students", "guardians"],
    urgent: false,
  },
  {
    id: "N003",
    title: "Annual Sports Day — 20th November",
    content: "Annual Sports Day will be held on 20th November 2025 at the school ground. All students are required to participate. Guardians are cordially invited.",
    date: "2025-10-28",
    targetRoles: ["students", "guardians", "teachers"],
    urgent: false,
  },
];

export const CLASS_SECTIONS: { cls: ClassLevel; section: SectionLabel }[] = [
  { cls: "6", section: "A" }, { cls: "6", section: "B" },
  { cls: "7", section: "A" }, { cls: "7", section: "B" },
  { cls: "8", section: "A" }, { cls: "8", section: "B" },
  { cls: "9", section: "A" }, { cls: "9", section: "B" },
  { cls: "10", section: "A" }, { cls: "10", section: "B" },
];

export const CLASSES: ClassLevel[] = ["6", "7", "8", "9", "10"];
export const SECTIONS: SectionLabel[] = ["A", "B"];
