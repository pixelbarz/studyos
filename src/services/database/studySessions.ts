import { getDB } from './db';
import type { StudySession } from '../../types';
import { generateId } from '../../utils/id';

export async function getStudySessions(): Promise<StudySession[]> {
  const db = await getDB();
  return db.getAll('studySessions');
}

export async function createStudySession(
  data: Omit<StudySession, 'id' | 'createdAt'>
): Promise<StudySession> {
  const db = await getDB();
  const session: StudySession = {
    ...data,
    id: generateId(),
    createdAt: Date.now(),
  };
  await db.put('studySessions', session);
  return session;
}

export async function deleteStudySession(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('studySessions', id);
}

export async function bulkPutStudySessions(sessions: StudySession[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('studySessions', 'readwrite');
  await Promise.all([...sessions.map((s) => tx.store.put(s)), tx.done]);
}
