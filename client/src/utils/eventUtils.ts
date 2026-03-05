import { EventDTO } from '../types';
import { timeToMinutes } from './dateUtils';

export interface PositionedEvent {
  event: EventDTO;
  column: number;
  totalColumns: number;
}

/**
 * Given a list of events in the same lane/day, compute overlap groups
 * and assign each event a column index and total columns count.
 * Uses a sweep-line algorithm.
 */
export function computeOverlapLayout(events: EventDTO[]): PositionedEvent[] {
  if (events.length === 0) return [];

  // Sort by start time
  const sorted = [...events].sort((a, b) => {
    const aStart = a.startTime ? timeToMinutes(a.startTime) : 0;
    const bStart = b.startTime ? timeToMinutes(b.startTime) : 0;
    return aStart - bStart;
  });

  const result: PositionedEvent[] = sorted.map((e) => ({ event: e, column: 0, totalColumns: 1 }));

  // Find overlapping groups
  let groupStart = 0;
  while (groupStart < sorted.length) {
    let groupEnd = groupStart;
    let maxEnd = endMinutes(sorted[groupStart]);

    for (let i = groupStart + 1; i < sorted.length; i++) {
      const startMin = startMinutes(sorted[i]);
      if (startMin < maxEnd) {
        groupEnd = i;
        maxEnd = Math.max(maxEnd, endMinutes(sorted[i]));
      } else {
        break;
      }
    }

    const groupSize = groupEnd - groupStart + 1;

    // Assign columns within group using greedy interval scheduling
    const columns: number[] = [];
    for (let i = groupStart; i <= groupEnd; i++) {
      // Find first column where this event doesn't overlap any previous event
      let col = 0;
      while (columns.some((_, j) => {
        if (result[groupStart + j].column !== col) return false;
        return overlaps(sorted[groupStart + j], sorted[i]);
      })) {
        col++;
      }
      result[i].column = col;
      columns.push(col);
    }

    const maxCol = Math.max(...result.slice(groupStart, groupEnd + 1).map((r) => r.column));
    for (let i = groupStart; i <= groupEnd; i++) {
      result[i].totalColumns = maxCol + 1;
    }

    if (groupSize === 1) {
      result[groupStart].totalColumns = 1;
    }

    groupStart = groupEnd + 1;
  }

  return result;
}

function startMinutes(e: EventDTO): number {
  return e.startTime ? timeToMinutes(e.startTime) : 0;
}

function endMinutes(e: EventDTO): number {
  if (e.endTime) return timeToMinutes(e.endTime);
  return startMinutes(e) + 60;
}

function overlaps(a: EventDTO, b: EventDTO): boolean {
  return startMinutes(a) < endMinutes(b) && endMinutes(a) > startMinutes(b);
}
