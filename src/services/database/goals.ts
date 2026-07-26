import { getDB } from './db';
import type { Goal } from '../../types';
import { generateId } from '../../utils/id';

export async function getGoals(): Promise<Goal[]> {
  const db = await getDB();
  return db.getAll('goals');
}

export async function createGoal(
  data: Omit<Goal, 'id' | 'createdAt' | 'currentProgress' | 'completed'>
): Promise<Goal> {
  const db = await getDB();
  const goal: Goal = {
    ...data,
    id: generateId(),
    currentProgress: 0,
    completed: false,
    createdAt: Date.now(),
  };
  await db.put('goals', goal);
  return goal;
}

export async function updateGoal(id: string, changes: Partial<Goal>): Promise<Goal | undefined> {
  const db = await getDB();
  const existing = await db.get('goals', id);
  if (!existing) return undefined;
  const updated = { ...existing, ...changes };
  updated.completed = updated.currentProgress >= updated.target;
  await db.put('goals', updated);
  return updated;
}

export async function deleteGoal(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('goals', id);
}

export async function bulkPutGoals(goals: Goal[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('goals', 'readwrite');
  await Promise.all([...goals.map((g) => tx.store.put(g)), tx.done]);
}
