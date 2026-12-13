import { useEffect, useState } from 'react';

export type Progress = {
  lastSurahId: string;
  lastAyahNumber: number;
  practicedAyahsByDay: Record<string, string[]>;
  language: 'en' | 'ar';
  volume: number;
  darkMode: boolean;
  darkModeCustomized: boolean;
};
const KEY = 'little-ayah-progress-v1';
const initial: Progress = { lastSurahId: 'al-fatiha', lastAyahNumber: 1, practicedAyahsByDay: {}, language: 'en', volume: 0.7, darkMode: true, darkModeCustomized: false };

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Progress>;
      const practicedAyahsByDay = Object.fromEntries(
        Object.entries(saved.practicedAyahsByDay || {}).map(([day, values]) => [
          day,
          (values as Array<string | number>).map((value) =>
            typeof value === 'number' ? `${saved.lastSurahId || initial.lastSurahId}:${value}` : value,
          ),
        ]),
      );
      const migrated = { ...initial, ...saved, practicedAyahsByDay };
      if (typeof saved.darkModeCustomized !== 'boolean') {
        migrated.darkMode = true;
        migrated.darkModeCustomized = false;
      }
      return migrated;
    } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(progress)); }, [progress]);
  return { progress, setProgress };
}
