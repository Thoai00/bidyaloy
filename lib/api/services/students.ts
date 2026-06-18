// lib/api/services/students.ts
// Students service.
// Mock: returns INITIAL_STUDENTS in-memory.
// Real API: REST endpoints under /students.

import { USE_MOCK } from "../config";
import { http }     from "../client";
import { INITIAL_STUDENTS, Student, ClassLevel, SectionLabel } from "@/lib/data/schoolData";

// In-memory mutable store so local mutations (e.g. publishing results) persist
// within a session without a real backend.
let _mock: Student[] = [...INITIAL_STUDENTS];

export interface StudentListQuery {
  cls?:     ClassLevel;
  section?: SectionLabel;
  search?:  string;
  page?:    number;
  limit?:   number;
}

export const studentService = {
  /** Fetch all students, optionally filtered. */
  list: (query?: StudentListQuery): Promise<Student[]> => {
    if (USE_MOCK) {
      let result = _mock;
      if (query?.cls)     result = result.filter(s => s.cls     === query.cls);
      if (query?.section) result = result.filter(s => s.section === query.section);
      if (query?.search) {
        const q = query.search.toLowerCase();
        result = result.filter(s =>
          s.name.toLowerCase().includes(q) || String(s.roll).includes(q),
        );
      }
      return Promise.resolve(result);
    }
    const params = new URLSearchParams();
    if (query?.cls)     params.set("cls",     query.cls);
    if (query?.section) params.set("section", query.section);
    if (query?.search)  params.set("search",  query.search);
    if (query?.page)    params.set("page",    String(query.page));
    if (query?.limit)   params.set("limit",   String(query.limit));
    return http.get<Student[]>(`/students?${params}`);
  },

  /** Fetch a single student by ID. */
  get: (id: string): Promise<Student> => {
    if (USE_MOCK) {
      const s = _mock.find(s => s.id === id);
      if (!s) return Promise.reject(new Error(`Student ${id} not found`));
      return Promise.resolve(s);
    }
    return http.get<Student>(`/students/${id}`);
  },

  /**
   * Partial update — used for publishing marks, updating fee status, etc.
   * Mock: mutates the in-memory store so the change is visible immediately.
   */
  update: (id: string, data: Partial<Student>): Promise<Student> => {
    if (USE_MOCK) {
      const idx = _mock.findIndex(s => s.id === id);
      if (idx === -1) return Promise.reject(new Error(`Student ${id} not found`));
      _mock = _mock.map(s => (s.id === id ? { ...s, ...data } : s));
      return Promise.resolve(_mock[idx]);
    }
    return http.patch<Student>(`/students/${id}`, data);
  },

  /**
   * Bulk replace the local list (used by parent components that manage the
   * full array, e.g. after ResultsTab publishes many marks at once).
   * Real API: would fire individual PATCH requests or a bulk endpoint.
   */
  syncLocal: (students: Student[]): void => {
    _mock = [...students];
  },

  /** Reset mock store to initial seed data (dev/testing only). */
  _reset: (): void => { _mock = [...INITIAL_STUDENTS]; },
};
