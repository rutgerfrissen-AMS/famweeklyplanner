import { useRef, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { format } from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { useEvents, useUpdateEvent } from '../../api/events';
import { EventDTO } from '../../types';
import { toDateString, isToday } from '../../utils/dateUtils';
import { TimeGutter } from './TimeGutter';
import { DayColumn } from './DayColumn';

export function DayView() {
  const { currentDate } = useCalendarStore();
  const updateEvent = useUpdateEvent();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dateStr = toDateString(currentDate);
  const { data: events = [] } = useEvents(dateStr, dateStr);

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
    const [date, owner] = String(e.over.id).split('__');
    updateEvent.mutate({
      id: eventData.parentEventId ?? eventData.id,
      payload: { date, owner: owner as EventDTO['owner'], targetDate: eventData.date },
      scope: eventData.isRecurring ? 'this' : 'all',
    });
  };

  const today = isToday(currentDate);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Day header */}
      <div style={{ padding: '12px 24px', borderBottom: '2px solid #E8DDD3', flexShrink: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {format(currentDate, 'EEEE')}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: today ? '#E07A5F' : '#2D2420', lineHeight: 1.1 }}>
          {format(currentDate, 'd MMMM yyyy')}
        </div>
      </div>

      <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', display: 'flex' }}>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <TimeGutter />
          <DayColumn date={currentDate} events={events} splitLane />
        </DndContext>
      </div>
    </div>
  );
}
