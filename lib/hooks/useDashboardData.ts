// lib/hooks/useDashboardData.ts
// Central hook that loads all shared dashboard data via the API service layer.
// Works identically in mock mode (instant) and live API mode (async).

"use client";

import { useState, useEffect, useCallback } from "react";
import { students, teachers, notices, staff } from "@/lib/api";
import type { Student, Teacher, Notice, Staff } from "@/lib/data/schoolData";

export interface DashboardData {
  students: Student[];
  teachers: Teacher[];
  notices:  Notice[];
  staff:    Staff[];
  loading:  boolean;
  error:    string | null;
  // Setters — update local state AND sync the in-memory mock store
  setStudents: (s: Student[]) => void;
  setTeachers: (t: Teacher[]) => void;
  setNotices:  (n: Notice[])  => void;
  reload:      () => void;
}

export function useDashboardData(): DashboardData {
  const [data, setData] = useState<{
    students: Student[];
    teachers: Teacher[];
    notices:  Notice[];
    staff:    Staff[];
  }>({ students: [], teachers: [], notices: [], staff: [] });

  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [rev,     setRev]     = useState(0); // increment to force reload

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      students.list(),
      teachers.list(),
      notices.list(),
      staff.list(),
    ]).then(([s, t, n, st]) => {
      if (!cancelled) {
        setData({ students: s, teachers: t, notices: n, staff: st });
        setLoading(false);
      }
    }).catch(err => {
      if (!cancelled) {
        setError(err instanceof Error ? err.message : String(err));
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [rev]);

  const setStudents = useCallback((s: Student[]) => {
    setData(d => ({ ...d, students: s }));
    students.syncLocal(s);
  }, []);

  const setTeachers = useCallback((t: Teacher[]) => {
    setData(d => ({ ...d, teachers: t }));
    teachers.syncLocal(t);
  }, []);

  const setNotices = useCallback((n: Notice[]) => {
    setData(d => ({ ...d, notices: n }));
    notices.syncLocal(n);
  }, []);

  const reload = useCallback(() => setRev(r => r + 1), []);

  return { ...data, loading, error, setStudents, setTeachers, setNotices, reload };
}
