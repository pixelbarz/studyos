import { getDB } from './db';
import type { Settings } from '../../types';

export const DEFAULT_SETTINGS: Settings = {
  id: 'settings',
  theme: 'light',
  pomodoroFocus: 25,
  pomodoroShortBreak: 5,
  pomodoroLongBreak: 15,
  pomodoroLongBreakInterval: 4,
  soundEnabled: true,
  userName: 'Estudante',
};

export async function getSettings(): Promise<Settings> {
  const db = await getDB();
  const settings = await db.get('settings', 'settings');
  return { ...DEFAULT_SETTINGS, ...settings };
}

export async function updateSettings(changes: Partial<Settings>): Promise<Settings> {
  const db = await getDB();
  const current = await getSettings();
  const updated: Settings = { ...current, ...changes, id: 'settings' };
  await db.put('settings', updated);
  return updated;
}

export async function putSettings(settings: Settings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, id: 'settings' });
}
