import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addDays,
  format,
  isSameDay,
  isToday,
  parseISO,
  differenceInMinutes,
} from 'date-fns';

export { startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, format, isSameDay, isToday, parseISO, differenceInMinutes };

/** Get Monday-starting week days for a given date */
export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Format a date as YYYY-MM-DD */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Parse HH:MM into total minutes from midnight */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Convert minutes from midnight to HH:MM string */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Calculate top % and height % for an event in a 1440-minute day grid */
export function eventGridPosition(startTime: string, endTime: string): { top: number; height: number } {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const duration = Math.max(end - start, 30); // minimum 30 min display height
  return {
    top: (start / 1440) * 100,
    height: (duration / 1440) * 100,
  };
}

/** Get the week range string for display */
export function weekRangeLabel(date: Date): string {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  if (start.getMonth() === end.getMonth()) {
    return `${format(start, 'd')}–${format(end, 'd MMM yyyy')}`;
  }
  return `${format(start, 'd MMM')} – ${format(end, 'd MMM yyyy')}`;
}

export { startOfWeek as weekStart };
