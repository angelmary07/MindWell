export interface DefaultWindDownTask {
  taskId: string;
  label: string;
  detail: string;
  sortOrder: number;
}

export const DEFAULT_WIND_DOWN_TASKS: DefaultWindDownTask[] = [
  {
    taskId: 'dim',
    label: 'Soften room lighting',
    detail: 'Switch harsh overhead bulbs for warm ambient light.',
    sortOrder: 0,
  },
  {
    taskId: 'breaths',
    label: 'Three slow exhales',
    detail: 'Drop your shoulders away from your ears on each breath out.',
    sortOrder: 1,
  },
  {
    taskId: 'park',
    label: "Park tomorrow's main task",
    detail: 'Write down one priority so your mind stops rehearsing it.',
    sortOrder: 2,
  },
  {
    taskId: 'hydrate',
    label: 'Warm tea or glass of water',
    detail: 'A quiet physical cue that the workday is complete.',
    sortOrder: 3,
  },
];

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRelativeDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getDateKey(d);
}
