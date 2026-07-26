import type { StudySession } from '../types';
import { addDays, toISODate, todayISO } from './date';

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  studiedDatesSet: Set<string>;
  daysStudiedThisMonth: number;
}

export function computeStreak(sessions: StudySession[]): StreakInfo {
  const studiedDatesSet = new Set(sessions.map((s) => s.date));

  // Current streak: count backwards from today (or yesterday if today has no session yet).
  let currentStreak = 0;
  let cursor = new Date();
  if (!studiedDatesSet.has(todayISO())) {
    cursor = addDays(cursor, -1);
  }
  while (studiedDatesSet.has(toISODate(cursor))) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest streak: scan all studied dates.
  const sortedDates = Array.from(studiedDatesSet).sort();
  let longestStreak = 0;
  let running = 0;
  let prevDate: string | null = null;
  for (const dateStr of sortedDates) {
    if (prevDate) {
      const [y, m, d] = prevDate.split('-').map(Number);
      const expectedNext = toISODate(addDays(new Date(y, m - 1, d), 1));
      running = expectedNext === dateStr ? running + 1 : 1;
    } else {
      running = 1;
    }
    longestStreak = Math.max(longestStreak, running);
    prevDate = dateStr;
  }

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const daysStudiedThisMonth = Array.from(studiedDatesSet).filter((d) =>
    d.startsWith(currentMonthPrefix)
  ).length;

  return { currentStreak, longestStreak, studiedDatesSet, daysStudiedThisMonth };
}
