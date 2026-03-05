import { RRule, rrulestr } from 'rrule';
import { DBEvent, EventDTO } from '../types';
import { dbEventToDTO } from '../routes/events';

/**
 * Expand a recurring master event into individual occurrence DTOs
 * within the given date range [start, end].
 */
export function expandRecurring(
  event: DBEvent,
  start: Date,
  end: Date
): EventDTO[] {
  if (!event.recurrence_rule) return [];

  let rule: RRule;
  try {
    // Parse anchor date as UTC noon to avoid DST issues
    const anchorDate = parseLocalDate(event.date);
    rule = rrulestr(event.recurrence_rule, { dtstart: anchorDate });
  } catch {
    return [];
  }

  // Clamp by recurrence_end if set
  const rangeEnd = event.recurrence_end
    ? new Date(Math.min(end.getTime(), parseLocalDate(event.recurrence_end).getTime()))
    : end;

  const occurrences = rule.between(start, rangeEnd, true);

  return occurrences.map((occDate) => {
    const dateStr = formatDate(occDate);
    const base = dbEventToDTO(event);
    return {
      ...base,
      id: event.id,
      date: dateStr,
      virtualId: `${event.id}_${dateStr}`,
    };
  });
}

/**
 * Merge expanded recurrence occurrences with exception rows.
 * Exception rows override or delete their corresponding occurrence.
 */
export function mergeWithExceptions(
  expanded: EventDTO[],
  exceptions: DBEvent[]
): EventDTO[] {
  // Build a map: exceptionDate -> exception row
  const exMap = new Map<string, DBEvent>();
  for (const ex of exceptions) {
    if (ex.exception_date) {
      exMap.set(ex.exception_date, ex);
    }
  }

  const result: EventDTO[] = [];
  for (const occurrence of expanded) {
    const ex = exMap.get(occurrence.date);
    if (ex) {
      if (ex.deleted) continue; // deleted exception — skip this occurrence
      result.push(dbEventToDTO(ex));
    } else {
      result.push(occurrence);
    }
  }

  return result;
}

function parseLocalDate(dateStr: string): Date {
  // Parse YYYY-MM-DD as UTC midnight
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
