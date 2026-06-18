// lib/api/services/staff.ts

import { USE_MOCK } from "../config";
import { http }     from "../client";
import { STAFF, Staff } from "@/lib/data/schoolData";

export const staffService = {
  list: (): Promise<Staff[]> => {
    if (USE_MOCK) return Promise.resolve(STAFF);
    return http.get<Staff[]>("/staff");
  },
};
