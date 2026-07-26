import { getDB } from './db';
import type { Task } from '../../types';
import { generateId } from '../../utils/id';

export async function getTasks(): Promise<Task[]> {
  const db = await getDB();
  return db.getAll('tasks');
}

export async function getTask(id: string): Promise<Task | undefined> {
  const db = await getDB();
  return db.get('tasks', id);
}

export async function createTask(data: Omit<Task, 'id' | 'createdAt' | 'completedAt'>): Promise<Task> {
  const db = await getDB();
  const task: Task = {
    ...data,
    id: generateId(),
    createdAt: Date.now(),
    completedAt: data.completed ? Date.now() : null,
  };
  await db.put('tasks', task);
  return task;
}

export async function updateTask(id: string, changes: Partial<Task>): Promise<Task | undefined> {
  const db = await getDB();
  const existing = await db.get('tasks', id);
  if (!existing) return undefined;
  const updated: Task = {
    ...existing,
    ...changes,
    completedAt:
      changes.completed !== undefined
        ? changes.completed
          ? Date.now()
          : null
        : existing.completedAt,
  };
  await db.put('tasks', updated);
  return updated;
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('tasks', id);
}

export async function bulkPutTasks(tasks: Task[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('tasks', 'readwrite');
  await Promise.all([...tasks.map((t) => tx.store.put(t)), tx.done]);
}
