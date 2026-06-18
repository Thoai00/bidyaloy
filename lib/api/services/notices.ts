// lib/api/services/notices.ts

import { USE_MOCK } from "../config";
import { http }     from "../client";
import { INITIAL_NOTICES, Notice } from "@/lib/data/schoolData";

let _mock: Notice[] = [...INITIAL_NOTICES];

export const noticeService = {
  list: (): Promise<Notice[]> => {
    if (USE_MOCK) return Promise.resolve(_mock);
    return http.get<Notice[]>("/notices");
  },

  create: (data: Omit<Notice, "id">): Promise<Notice> => {
    if (USE_MOCK) {
      const notice: Notice = { id: `N${Date.now()}`, ...data };
      _mock = [notice, ..._mock];
      return Promise.resolve(notice);
    }
    return http.post<Notice>("/notices", data);
  },

  update: (id: string, data: Partial<Notice>): Promise<Notice> => {
    if (USE_MOCK) {
      _mock = _mock.map(n => (n.id === id ? { ...n, ...data } : n));
      return Promise.resolve(_mock.find(n => n.id === id)!);
    }
    return http.patch<Notice>(`/notices/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    if (USE_MOCK) {
      _mock = _mock.filter(n => n.id !== id);
      return Promise.resolve();
    }
    return http.delete<void>(`/notices/${id}`);
  },

  syncLocal: (notices: Notice[]): void => { _mock = [...notices]; },

  _reset: (): void => { _mock = [...INITIAL_NOTICES]; },
};
