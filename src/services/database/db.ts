import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Task, Subject, StudySession, Goal, Settings } from '../../types';

interface StudyOSDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-dueDate': string; 'by-subject': string };
  };
  subjects: {
    key: string;
    value: Subject;
  };
  studySessions: {
    key: string;
    value: StudySession;
    indexes: { 'by-date': string; 'by-subject': string };
  };
  goals: {
    key: string;
    value: Goal;
  };
  settings: {
    key: string;
    value: Settings;
  };
}

const DB_NAME = 'studyos-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<StudyOSDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<StudyOSDB>> {
  if (!dbPromise) {
    dbPromise = openDB<StudyOSDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-dueDate', 'dueDate');
          taskStore.createIndex('by-subject', 'subjectId');
        }
        if (!db.objectStoreNames.contains('subjects')) {
          db.createObjectStore('subjects', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('studySessions')) {
          const sessionStore = db.createObjectStore('studySessions', { keyPath: 'id' });
          sessionStore.createIndex('by-date', 'date');
          sessionStore.createIndex('by-subject', 'subjectId');
        }
        if (!db.objectStoreNames.contains('goals')) {
          db.createObjectStore('goals', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['tasks', 'subjects', 'studySessions', 'goals', 'settings'], 'readwrite');
  await Promise.all([
    tx.objectStore('tasks').clear(),
    tx.objectStore('subjects').clear(),
    tx.objectStore('studySessions').clear(),
    tx.objectStore('goals').clear(),
    tx.objectStore('settings').clear(),
    tx.done,
  ]);
}
