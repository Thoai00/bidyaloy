// lib/api/services/teachers.ts

import { USE_MOCK } from "../config";
import { http }     from "../client";
import { INITIAL_TEACHERS, Teacher } from "@/lib/data/schoolData";

let _mock: Teacher[] = [...INITIAL_TEACHERS];

export const teacherService = {
  list: (): Promise<Teacher[]> => {
    if (USE_MOCK) return Promise.resolve(_mock);
    return http.get<Teacher[]>("/teachers");
  },

  get: (id: string): Promise<Teacher> => {
    if (USE_MOCK) {
      const t = _mock.find(t => t.id === id);
      if (!t) return Promise.reject(new Error(`Teacher ${id} not found`));
      return Promise.resolve(t);
    }
    return http.get<Teacher>(`/teachers/${id}`);
  },

  update: (id: string, data: Partial<Teacher>): Promise<Teacher> => {
    if (USE_MOCK) {
      _mock = _mock.map(t => (t.id === id ? { ...t, ...data } : t));
      const updated = _mock.find(t => t.id === id)!;
      return Promise.resolve(updated);
    }
    return http.patch<Teacher>(`/teachers/${id}`, data);
  },

  syncLocal: (teachers: Teacher[]): void => { _mock = [...teachers]; },

  _reset: (): void => { _mock = [...INITIAL_TEACHERS]; },
};
