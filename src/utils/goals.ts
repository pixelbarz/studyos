import type { Goal, Task, StudySession } from '../types';

/**
 * Computes a goal's current progress dynamically from tasks and study sessions,
 * instead of relying on a manually incremented counter.
 */
export function computeGoalProgress(goal: Goal, tasks: Task[], studySessions: StudySession[]): number {
  const matchesSubject = (subjectId: string | null) =>
    !goal.subjectId || subjectId === goal.subjectId;
  const withinDeadline = (dateOrTimestamp: string | number) => {
    if (!goal.deadline) return true;
    if (typeof dateOrTimestamp === 'number') {
      return new Date(dateOrTimestamp).toISOString().slice(0, 10) <= goal.deadline;
    }
    return dateOrTimestamp <= goal.deadline;
  };

  if (goal.type === 'horas') {
    const createdDateFloor = new Date(goal.createdAt).toISOString().slice(0, 10);
    const minutes = studySessions
      .filter((s) => matchesSubject(s.subjectId) && withinDeadline(s.date) && s.date >= createdDateFloor)
      .reduce((sum, s) => sum + s.duration, 0);
    return Math.round((minutes / 60) * 10) / 10;
  }

  if (goal.type === 'tarefas') {
    return tasks.filter(
      (t) => t.completed && matchesSubject(t.subjectId) && (!t.completedAt || withinDeadline(t.completedAt)) && (!t.completedAt || t.completedAt >= goal.createdAt)
    ).length;
  }

  // sessoes
  const createdDateFloor = new Date(goal.createdAt).toISOString().slice(0, 10);
  return studySessions.filter(
    (s) => matchesSubject(s.subjectId) && withinDeadline(s.date) && s.date >= createdDateFloor
  ).length;
}
