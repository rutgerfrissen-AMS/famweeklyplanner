import { useState } from 'react';
import { EventDTO, Category, Owner, CreateEventPayload } from '../../types';
import { CATEGORIES, PEOPLE } from '../../constants/categories';
import { Button } from '../ui/Button';

interface Props {
  initial?: Partial<EventDTO & { date: string }>;
  onSave: (payload: CreateEventPayload) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

const RECURRENCE_OPTIONS = [
  { label: 'Does not repeat', value: '' },
  { label: 'Daily', value: 'FREQ=DAILY' },
  { label: 'Weekly', value: 'FREQ=WEEKLY' },
  { label: 'Every weekday (Mon–Fri)', value: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },
  { label: 'Every 2 weeks', value: 'FREQ=WEEKLY;INTERVAL=2' },
  { label: 'Monthly', value: 'FREQ=MONTHLY' },
];

export function EventEditForm({ initial, onSave, onCancel, isSaving }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState(initial?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState(initial?.endTime ?? '10:00');
  const [allDay, setAllDay] = useState(initial?.allDay ?? false);
  const [category, setCategory] = useState<Category>(initial?.category ?? 'household');
  const [owner, setOwner] = useState<Owner>(initial?.owner ?? 'both');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [recurrenceRule, setRecurrenceRule] = useState(initial?.recurrenceRule ?? '');
  const [recurrenceEnd, setRecurrenceEnd] = useState(initial?.recurrenceEnd ?? '');
  const [colorOverride, setColorOverride] = useState(initial?.colorOverride ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      date,
      startTime: allDay ? null : startTime,
      endTime: allDay ? null : endTime,
      allDay,
      category,
      owner,
      notes: notes || null,
      isRecurring: Boolean(recurrenceRule),
      recurrenceRule: recurrenceRule || null,
      recurrenceEnd: recurrenceEnd || null,
      colorOverride: colorOverride || null,
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 12px',
    border: '1.5px solid #E8DDD3',
    borderRadius: 8,
    fontSize: 14,
    color: '#2D2420',
    background: '#fff',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 12,
    fontWeight: 600,
    color: '#7A6A62',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: 24 }}>
      {/* Title */}
      <div style={{ marginBottom: 16 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Event title"
          autoFocus
          style={{ ...inputStyle, fontSize: 18, fontWeight: 600, border: 'none', borderBottom: '2px solid #E8DDD3', borderRadius: 0, padding: '8px 0' }}
        />
      </div>

      {/* Date & Time */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 1 }}>
          <label style={{ ...labelStyle, margin: 0 }}>All day</label>
          <input
            type="checkbox"
            checked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
            style={{ width: 16, height: 16, cursor: 'pointer' }}
          />
        </div>
      </div>

      {!allDay && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Start time</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>End time</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={inputStyle} />
          </div>
        </div>
      )}

      {/* Person */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Who</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['rutger', 'nadine', 'both'] as Owner[]).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOwner(o)}
              style={{
                flex: 1,
                padding: '7px 0',
                borderRadius: 8,
                border: `2px solid ${owner === o ? PEOPLE[o].color : '#E8DDD3'}`,
                background: owner === o ? PEOPLE[o].color + '18' : '#fff',
                color: owner === o ? PEOPLE[o].color : '#7A6A62',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {PEOPLE[o].label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Category</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(Object.entries(CATEGORIES) as [Category, typeof CATEGORIES[Category]][]).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              style={{
                padding: '5px 12px',
                borderRadius: 20,
                border: `2px solid ${category === key ? cfg.color : 'transparent'}`,
                background: category === key ? cfg.lightColor : '#F5EFE9',
                color: category === key ? cfg.color : '#7A6A62',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cfg.emoji} {cfg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recurrence */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Repeat</label>
        <select
          value={recurrenceRule}
          onChange={(e) => setRecurrenceRule(e.target.value)}
          style={{ ...inputStyle, cursor: 'pointer' }}
        >
          {RECURRENCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {recurrenceRule && (
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Repeat until (optional)</label>
          <input
            type="date"
            value={recurrenceEnd}
            onChange={(e) => setRecurrenceEnd(e.target.value)}
            style={inputStyle}
          />
        </div>
      )}

      {/* Notes */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add a note..."
          rows={3}
          style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
        />
      </div>

      {/* Color override */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <label style={{ ...labelStyle, margin: 0 }}>Custom color</label>
        <input
          type="color"
          value={colorOverride || CATEGORIES[category].color}
          onChange={(e) => setColorOverride(e.target.value)}
          style={{ width: 32, height: 32, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 2 }}
        />
        {colorOverride && (
          <button type="button" onClick={() => setColorOverride('')} style={{ fontSize: 12, color: '#7A6A62', background: 'none', border: 'none', cursor: 'pointer' }}>
            Reset
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!title.trim() || isSaving}>
          {isSaving ? 'Saving…' : 'Save event'}
        </Button>
      </div>
    </form>
  );
}
