// lib/api/index.ts
// Single import point: import { api } from "@/lib/api"

export { studentService as students } from "./services/students";
export { teacherService as teachers } from "./services/teachers";
export { noticeService  as notices  } from "./services/notices";
export { staffService   as staff    } from "./services/staff";
export { authService    as auth     } from "./services/auth";
export { USE_MOCK, API_BASE }          from "./config";
