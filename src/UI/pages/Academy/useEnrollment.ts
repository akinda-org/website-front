import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "akinda_enrolled_courses";
const ENROLLMENT_EVENT = "akinda:enrollment-changed";

function readEnrolledIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number) : [];
  } catch {
    return [];
  }
}

function writeEnrolledIds(ids: number[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(ENROLLMENT_EVENT));
}

/**
 * Demo enrollment store backed by localStorage. Lets the Academy flow decide
 * whether to show the Course Details page (not enrolled) or the Course
 * Dashboard (enrolled & started) without a backend.
 */
export function useEnrollment() {
  const [enrolledIds, setEnrolledIds] = useState<number[]>(readEnrolledIds);

  useEffect(() => {
    const sync = () => setEnrolledIds(readEnrolledIds());
    window.addEventListener(ENROLLMENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ENROLLMENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isEnrolled = useCallback(
    (courseId: number) => enrolledIds.includes(courseId),
    [enrolledIds]
  );

  const enroll = useCallback((courseId: number) => {
    const next = Array.from(new Set([...readEnrolledIds(), courseId]));
    writeEnrolledIds(next);
  }, []);

  const unenroll = useCallback((courseId: number) => {
    const next = readEnrolledIds().filter((id) => id !== courseId);
    writeEnrolledIds(next);
  }, []);

  return { enrolledIds, isEnrolled, enroll, unenroll };
}
