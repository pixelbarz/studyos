import { getDB } from './db';
import type { Subject } from '../../types';
import { generateId } from '../../utils/id';

export async function getSubjects(): Promise<Subject[]> {
  const db = await getDB();
  return db.getAll('subjects');
}

export async function getSubject(id: string): Promise<Subject | undefined> {
  const db = await getDB();
  return db.get('subjects', id);
}

export async function createSubject(
  data: Omit<Subject, 'id' | 'createdAt' | 'progress' | 'totalStudyTime'> & { progress?: number }
): Promise<Subject> {
  const db = await getDB();
  const subject: Subject = {
    ...data,
    progress: data.progress ?? 0,
    totalStudyTime: 0,
    id: generateId(),
    createdAt: Date.now(),
  };
  await db.put('subjects', subject);
  return subject;
}

export async function updateSubject(id: string, changes: Partial<Subject>): Promise<Subject | undefined> {
  const db = await getDB();
  const existing = await db.get('subjects', id);
  if (!existing) return undefined;
  const updated = { ...existing, ...changes };
  await db.put('subjects', updated);
  return updated;
}

export async function deleteSubject(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('subjects', id);
}

export async function bulkPutSubjects(subjects: Subject[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('subjects', 'readwrite');
  await Promise.all([...subjects.map((s) => tx.store.put(s)), tx.done]);
}
