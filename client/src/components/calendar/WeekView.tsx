import { useRef, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { format, isToday } from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { useEvents } from '../../api/events';
import { useUpdateEvent } from '../../api/events';
import { EventDTO } from '../../types';
import { getWeekDays, toDateString } from '../../utils/dateUtils';
import { TimeGutter } from './TimeGutter';
import { DayColumn } from './DayColumn';
import { PEOPLE } from '../../constants/categories';

export function WeekView() {
  const { currentDate } = useCalendarStore();
  const updateEvent = useUpdateEvent();
  const scrollRef = useRef<HTMLDivElement>(null);

  const days = getWeekDays(currentDate);
  const start = toDateString(days[0]);
  const end = toDateString(days[6]);

  const { data: events = [], isLoading } = useEvents(start, end);

  // Scroll to 7am on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = (7 / 24) * 1440 - 60;
    }
  }, []);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const handleDragEnd = (e: DragEndEvent) => {
    if (!e.over) return;

    const eventData = e.active.data.current?.event as EventDTO | undefined;
    if (!eventData) return;

    const [dateStr, owner] = String(e.over.id).split('__');
    if (!dateStr) return;

    const id = eventData.parentEventId ?? eventData.id;
    const scope = eventData.isRecurring ? 'this' : 'all';

    updateEvent.mutate({
      id,
      payload: {
        date: dateStr,
        owner: owner as EventDTO['owner'],
        targetDate: eventData.date,
      },
      scope,
    });
  };

  const eventsForDay = (dateStr: string) =>
    events.filter((e) => e.date === dateStr);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Day headers */}
      <div style={{ display: 'flex', borderBottom: '2px solid #E8DDD3', flexShrink: 0 }}>
        <div style={{ width: 56, flexShrink: 0 }} />
        {days.map((day) => {
          const today = isToday(day);
          return (
            <div
              key={day.toISOString()}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '10px 4px 6px',
                borderRight: '1px solid #E8DDD3',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {format(day, 'EEE')}
              </div>
              <div style={{
                fontSize: 22,
                fontWeight: 700,
                color: today ? '#E07A5F' : '#2D2420',
                lineHeight: 1.2,
                marginTop: 2,
              }}>
                {format(day, 'd')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Split-lane person header */}
      <div style={{ display: 'flex', borderBottom: '1px solid #E8DDD3', flexShrink: 0, background: '#FFF5EC' }}>
        <div style={{ width: 56, flexShrink: 0 }} />
        {days.map((day) => (
          <div key={day.toISOString()} style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', borderRight: '1px solid #E8DDD3' }}>
            {(['rutger', 'nadine'] as const).map((owner) => (
              <div key={owner} style={{
                padding: '3px 6px',
                fontSize: 10,
                fontWeight: 700,
                color: PEOPLE[owner].color,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                borderRight: owner === 'rutger' ? '1px dashed #E8DDD3' : undefined,
                textAlign: 'center',
              }}>
                {PEOPLE[owner].label}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', display: 'flex' }}>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <TimeGutter />
          {days.map((day) => {
            const dateStr = toDateString(day);
            return (
              <DayColumn
                key={dateStr}
                date={day}
                events={eventsForDay(dateStr)}
                splitLane
              />
            );
          })}
        </DndContext>
      </div>

      {isLoading && (
        <div style={{ position: 'absolute', top: 0, right: 0, padding: 8, fontSize: 11, color: '#7A6A62' }}>
          Loading…
        </div>
      )}
    </div>
  );
}
