import { Router, Request, Response } from 'express';
import { z } from 'zod';
import db from '../db/database';
import { DBEvent, EventDTO, EditScope } from '../types';
import { expandRecurring, mergeWithExceptions } from '../services/recurrence';

export const eventsRouter = Router();

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function dbEventToDTO(row: DBEvent): EventDTO {
  return {
    id: row.id,
    title: row.title,
    notes: row.notes,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    allDay: row.all_day === 1,
    category: row.category as EventDTO['category'],
    owner: row.owner as EventDTO['owner'],
    colorOverride: row.color_override,
    isRecurring: row.is_recurring === 1,
    recurrenceRule: row.recurrence_rule,
    recurrenceEnd: row.recurrence_end,
    parentEventId: row.parent_event_id,
    isException: row.is_exception === 1,
    exceptionDate: row.exception_date,
    deleted: row.deleted === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getEvent(id: number): DBEvent | undefined {
  return db.prepare('SELECT * FROM events WHERE id = ?').get(id) as unknown as DBEvent | undefined;
}

// ─── Validation schemas ────────────────────────────────────────────────────────

const CategoryEnum = z.enum(['baby', 'sports', 'work', 'household', 'social', 'health', 'errands']);
const OwnerEnum = z.enum(['rutger', 'nadine', 'both']);

const CreateEventSchema = z.object({
  title: z.string().min(1),
  notes: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  allDay: z.boolean().optional().default(false),
  category: CategoryEnum.optional().default('household'),
  owner: OwnerEnum.optional().default('both'),
  colorOverride: z.string().nullable().optional(),
  isRecurring: z.boolean().optional().default(false),
  recurrenceRule: z.string().nullable().optional(),
  recurrenceEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

const UpdateEventSchema = CreateEventSchema.partial();

// ─── GET /api/events ──────────────────────────────────────────────────────────

eventsRouter.get('/', (req: Request, res: Response) => {
  const { start, end, owner, category } = req.query as Record<string, string | undefined>;

  if (!start || !end) {
    return res.status(400).json({ error: 'start and end query params required' });
  }

  // Non-recurring events in range
  let query = `
    SELECT * FROM events
    WHERE is_recurring = 0
      AND is_exception = 0
      AND deleted = 0
      AND date >= ? AND date <= ?
  `;
  const params: (string | number)[] = [start, end];

  if (owner && owner !== 'all') {
    query += ` AND (owner = ? OR owner = 'both')`;
    params.push(owner);
  }
  if (category) {
    query += ` AND category = ?`;
    params.push(category);
  }

  const simpleEvents = db.prepare(query).all(...params) as unknown as DBEvent[];

  // Recurring masters that could overlap the range
  let recurQuery = `
    SELECT * FROM events
    WHERE is_recurring = 1
      AND is_exception = 0
      AND deleted = 0
      AND date <= ?
      AND (recurrence_end IS NULL OR recurrence_end >= ?)
  `;
  const recurParams: string[] = [end, start];

  if (owner && owner !== 'all') {
    recurQuery += ` AND (owner = ? OR owner = 'both')`;
    recurParams.push(owner);
  }
  if (category) {
    recurQuery += ` AND category = ?`;
    recurParams.push(category);
  }

  const recurringMasters = db.prepare(recurQuery).all(...recurParams) as unknown as DBEvent[];

  const startDate = new Date(start + 'T00:00:00Z');
  const endDate = new Date(end + 'T23:59:59Z');

  const allExpanded: EventDTO[] = [];
  for (const master of recurringMasters) {
    const expanded = expandRecurring(master, startDate, endDate);
    if (expanded.length === 0) continue;

    const exceptions = db.prepare(`
      SELECT * FROM events
      WHERE parent_event_id = ?
        AND is_exception = 1
        AND exception_date >= ?
        AND exception_date <= ?
    `).all(master.id, start, end) as unknown as DBEvent[];

    const merged = mergeWithExceptions(expanded, exceptions);

    for (const occ of merged) {
      if (owner && owner !== 'all' && occ.owner !== owner && occ.owner !== 'both') continue;
      if (category && occ.category !== category) continue;
      allExpanded.push(occ);
    }
  }

  const result = [
    ...simpleEvents.map(dbEventToDTO),
    ...allExpanded,
  ].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.startTime ?? '00:00').localeCompare(b.startTime ?? '00:00');
  });

  return res.json(result);
});

// ─── GET /api/events/summary ──────────────────────────────────────────────────

eventsRouter.get('/summary', (req: Request, res: Response) => {
  const { start, end } = req.query as Record<string, string | undefined>;

  if (!start || !end) {
    return res.status(400).json({ error: 'start and end query params required' });
  }

  const rows = db.prepare(`
    SELECT date, owner, COUNT(*) as count
    FROM events
    WHERE is_exception = 0 AND deleted = 0
      AND is_recurring = 0
      AND date >= ? AND date <= ?
    GROUP BY date, owner
  `).all(start, end) as unknown as { date: string; owner: string; count: number }[];

  const summary: Record<string, Record<string, number>> = { rutger: {}, nadine: {} };

  for (const row of rows) {
    if (row.owner === 'rutger' || row.owner === 'both') {
      summary.rutger[row.date] = (summary.rutger[row.date] ?? 0) + row.count;
    }
    if (row.owner === 'nadine' || row.owner === 'both') {
      summary.nadine[row.date] = (summary.nadine[row.date] ?? 0) + row.count;
    }
  }

  return res.json(summary);
});

// ─── POST /api/events ─────────────────────────────────────────────────────────

eventsRouter.post('/', (req: Request, res: Response) => {
  const parsed = CreateEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const d = parsed.data;
  const result = db.prepare(`
    INSERT INTO events (
      title, notes, date, start_time, end_time, all_day,
      category, owner, color_override, is_recurring, recurrence_rule, recurrence_end
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    d.title,
    d.notes ?? null,
    d.date,
    d.startTime ?? null,
    d.endTime ?? null,
    d.allDay ? 1 : 0,
    d.category,
    d.owner,
    d.colorOverride ?? null,
    d.isRecurring ? 1 : 0,
    d.recurrenceRule ?? null,
    d.recurrenceEnd ?? null,
  );

  const newEvent = getEvent(Number(result.lastInsertRowid));
  if (!newEvent) return res.status(500).json({ error: 'Failed to create event' });
  return res.status(201).json(dbEventToDTO(newEvent));
});

// ─── PUT /api/events/:id ──────────────────────────────────────────────────────

eventsRouter.put('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const scope = (req.query.scope as EditScope) ?? 'all';

  const existing = getEvent(id);
  if (!existing) return res.status(404).json({ error: 'Event not found' });

  const parsed = UpdateEventSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const d = parsed.data;

  if (!existing.is_recurring || scope === 'all') {
    const fields: string[] = [];
    const vals: (string | number | null)[] = [];

    if (d.title !== undefined)         { fields.push('title = ?');          vals.push(d.title); }
    if (d.notes !== undefined)         { fields.push('notes = ?');          vals.push(d.notes ?? null); }
    if (d.date !== undefined)          { fields.push('date = ?');           vals.push(d.date); }
    if (d.startTime !== undefined)     { fields.push('start_time = ?');     vals.push(d.startTime ?? null); }
    if (d.endTime !== undefined)       { fields.push('end_time = ?');       vals.push(d.endTime ?? null); }
    if (d.allDay !== undefined)        { fields.push('all_day = ?');        vals.push(d.allDay ? 1 : 0); }
    if (d.category !== undefined)      { fields.push('category = ?');       vals.push(d.category); }
    if (d.owner !== undefined)         { fields.push('owner = ?');          vals.push(d.owner); }
    if (d.colorOverride !== undefined) { fields.push('color_override = ?'); vals.push(d.colorOverride ?? null); }
    if (d.isRecurring !== undefined)   { fields.push('is_recurring = ?');   vals.push(d.isRecurring ? 1 : 0); }
    if (d.recurrenceRule !== undefined){ fields.push('recurrence_rule = ?');vals.push(d.recurrenceRule ?? null); }
    if (d.recurrenceEnd !== undefined) { fields.push('recurrence_end = ?'); vals.push(d.recurrenceEnd ?? null); }

    if (fields.length === 0) return res.json(dbEventToDTO(existing));

    db.prepare(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`).run(...vals, id);
    const updated = getEvent(id)!;
    return res.json(dbEventToDTO(updated));
  }

  // Recurring: determine target date
  const targetDate: string = (d.date ?? (req.body as { targetDate?: string }).targetDate ?? existing.date) as string;

  if (scope === 'this') {
    const existingEx = db.prepare(
      'SELECT * FROM events WHERE parent_event_id = ? AND is_exception = 1 AND exception_date = ?'
    ).get(id, targetDate) as unknown as DBEvent | undefined;

    if (existingEx) {
      const fields: string[] = [];
      const vals: (string | number | null)[] = [];
      if (d.title !== undefined)         { fields.push('title = ?');          vals.push(d.title); }
      if (d.notes !== undefined)         { fields.push('notes = ?');          vals.push(d.notes ?? null); }
      if (d.date !== undefined)          { fields.push('date = ?');           vals.push(d.date!); }
      if (d.startTime !== undefined)     { fields.push('start_time = ?');     vals.push(d.startTime ?? null); }
      if (d.endTime !== undefined)       { fields.push('end_time = ?');       vals.push(d.endTime ?? null); }
      if (d.allDay !== undefined)        { fields.push('all_day = ?');        vals.push(d.allDay ? 1 : 0); }
      if (d.category !== undefined)      { fields.push('category = ?');       vals.push(d.category); }
      if (d.owner !== undefined)         { fields.push('owner = ?');          vals.push(d.owner); }
      if (d.colorOverride !== undefined) { fields.push('color_override = ?'); vals.push(d.colorOverride ?? null); }
      if (fields.length > 0) {
        db.prepare(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`).run(...vals, existingEx.id);
      }
      return res.json(dbEventToDTO(getEvent(existingEx.id)!));
    }

    const result = db.prepare(`
      INSERT INTO events (
        title, notes, date, start_time, end_time, all_day,
        category, owner, color_override, parent_event_id, is_exception, exception_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      d.title ?? existing.title,
      d.notes !== undefined ? (d.notes ?? null) : existing.notes,
      d.date ?? targetDate,
      d.startTime !== undefined ? (d.startTime ?? null) : existing.start_time,
      d.endTime !== undefined ? (d.endTime ?? null) : existing.end_time,
      d.allDay !== undefined ? (d.allDay ? 1 : 0) : existing.all_day,
      d.category ?? existing.category,
      d.owner ?? existing.owner,
      d.colorOverride !== undefined ? (d.colorOverride ?? null) : existing.color_override,
      id,
      targetDate,
    );
    return res.json(dbEventToDTO(getEvent(Number(result.lastInsertRowid))!));
  }

  if (scope === 'thisAndFuture') {
    db.prepare('UPDATE events SET recurrence_end = ? WHERE id = ?').run(prevDate(targetDate), id);
    const result = db.prepare(`
      INSERT INTO events (
        title, notes, date, start_time, end_time, all_day,
        category, owner, color_override, is_recurring, recurrence_rule, recurrence_end
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      d.title ?? existing.title,
      d.notes !== undefined ? (d.notes ?? null) : existing.notes,
      targetDate,
      d.startTime !== undefined ? (d.startTime ?? null) : existing.start_time,
      d.endTime !== undefined ? (d.endTime ?? null) : existing.end_time,
      d.allDay !== undefined ? (d.allDay ? 1 : 0) : existing.all_day,
      d.category ?? existing.category,
      d.owner ?? existing.owner,
      d.colorOverride !== undefined ? (d.colorOverride ?? null) : existing.color_override,
      1,
      existing.recurrence_rule,
      existing.recurrence_end,
    );
    return res.json(dbEventToDTO(getEvent(Number(result.lastInsertRowid))!));
  }

  return res.status(400).json({ error: 'Invalid scope' });
});

// ─── DELETE /api/events/:id ───────────────────────────────────────────────────

eventsRouter.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const scope = (req.query.scope as EditScope) ?? 'all';
  const targetDate = req.query.targetDate as string | undefined;

  const existing = getEvent(id);
  if (!existing) return res.status(404).json({ error: 'Event not found' });

  if (!existing.is_recurring || scope === 'all') {
    db.prepare('DELETE FROM events WHERE id = ?').run(id);
    return res.status(204).send();
  }

  if (scope === 'this' && targetDate) {
    const existingEx = db.prepare(
      'SELECT * FROM events WHERE parent_event_id = ? AND is_exception = 1 AND exception_date = ?'
    ).get(id, targetDate) as unknown as DBEvent | undefined;

    if (existingEx) {
      db.prepare('UPDATE events SET deleted = 1 WHERE id = ?').run(existingEx.id);
    } else {
      db.prepare(`
        INSERT INTO events (
          title, date, category, owner, parent_event_id, is_exception, exception_date, deleted
        ) VALUES (?, ?, ?, ?, ?, 1, ?, 1)
      `).run(existing.title, targetDate, existing.category, existing.owner, id, targetDate);
    }
    return res.status(204).send();
  }

  if (scope === 'thisAndFuture' && targetDate) {
    db.prepare('UPDATE events SET recurrence_end = ? WHERE id = ?').run(prevDate(targetDate), id);
    return res.status(204).send();
  }

  return res.status(400).json({ error: 'Invalid scope or missing targetDate' });
});

function prevDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
