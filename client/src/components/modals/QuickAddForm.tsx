import { useState, useRef, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useCalendarStore } from '../../store/calendarStore';
import { useCreateEvent } from '../../api/events';
import { Owner, Category } from '../../types';
import { CATEGORIES, PEOPLE } from '../../constants/categories';

export function QuickAddForm() {
  const { quickAddSlot, closeModal, openEventModal } = useCalendarStore();
  const createEvent = useCreateEvent();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState<Owner>(quickAddSlot?.owner ?? 'both');
  const [category, setCategory] = useState<Category>('household');

  useEffect(() => {
    if (quickAddSlot) {
      setOwner(quickAddSlot.owner);
      setTitle('');
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [quickAddSlot]);

  if (!quickAddSlot) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      date: quickAddSlot.date,
      startTime: quickAddSlot.time !== '00:00' ? quickAddSlot.time : undefined,
      endTime: quickAddSlot.time !== '00:00'
        ? addHour(quickAddSlot.time)
        : undefined,
      owner,
      category,
    };

    await createEvent.mutateAsync(payload);
    closeModal();
  };

  return (
    <Modal onClose={closeModal} width={380}>
      <form onSubmit={handleSubmit} style={{ padding: 24 }}>
        <div style={{ marginBottom: 16, color: '#7A6A62', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {quickAddSlot.date} {quickAddSlot.time !== '00:00' ? `· ${quickAddSlot.time}` : ''}
        </div>

        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a title..."
          style={{
            width: '100%',
            fontSize: 18,
            fontWeight: 600,
            border: 'none',
            outline: 'none',
            color: '#2D2420',
            marginBottom: 20,
            background: 'transparent',
            boxSizing: 'border-box',
          }}
        />

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {(['rutger', 'nadine', 'both'] as Owner[]).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOwner(o)}
              style={{
                padding: '4px 12px',
                borderRadius: 20,
                border: `2px solid ${owner === o ? PEOPLE[o].color : '#E8DDD3'}`,
                background: owner === o ? PEOPLE[o].color + '20' : 'transparent',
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
          {(Object.entries(CATEGORIES) as [Category, typeof CATEGORIES[Category]][]).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              style={{
                padding: '3px 10px',
                borderRadius: 16,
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

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" size="sm" onClick={closeModal}>Cancel</Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              // TODO: open full event form — for now just create with quick-add data
              // openEventModal with pre-fill would require a separate mechanism
            }}
          >
            More options
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={!title.trim() || createEvent.isPending}>
            {createEvent.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function addHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const next = Math.min(h + 1, 23);
  return `${String(next).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
