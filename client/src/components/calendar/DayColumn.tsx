import { useDroppable } from '@dnd-kit/core';
import { EventDTO, Owner } from '../../types';
import { EventBlock } from './EventBlock';
import { computeOverlapLayout } from '../../utils/eventUtils';
import { isToday, toDateString } from '../../utils/dateUtils';
import { useCalendarStore } from '../../store/calendarStore';
import { PEOPLE, CATEGORIES } from '../../constants/categories';

const GRID_HEIGHT = 1440; // px total

interface Props {
  date: Date;
  events: EventDTO[];
  splitLane?: boolean;
}

export function DayColumn({ date, events, splitLane = true }: Props) {
  const { openQuickAdd } = useCalendarStore();
  const dateStr = toDateString(date);
  const today = isToday(date);

  const rutgerEvents = events.filter((e) => e.owner === 'rutger' || e.owner === 'both');
  const nadineEvents = events.filter((e) => e.owner === 'nadine' || e.owner === 'both');
  const allDayEvents = events.filter((e) => e.allDay);

  const handleSlotClick = (e: React.MouseEvent, owner: Owner) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const minutes = Math.floor((y / GRID_HEIGHT) * 1440);
    const snapped = Math.round(minutes / 15) * 15;
    const h = Math.floor(snapped / 60);
    const m = snapped % 60;
    const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    openQuickAdd({ date: dateStr, time, owner });
  };

  return (
    <div style={{
      flex: 1,
      borderRight: '1px solid #E8DDD3',
      background: today ? '#FFF8F3' : '#fff',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* All-day events row */}
      {allDayEvents.length > 0 && (
        <div style={{ borderBottom: '1px solid #E8DDD3', padding: '3px 4px', minHeight: 28, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {allDayEvents.map((ev) => (
            <AllDayChip key={ev.virtualId ?? ev.id} event={ev} dateStr={dateStr} />
          ))}
        </div>
      )}

      {/* Time grid — split lane */}
      {splitLane ? (
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative' }}>
          <Lane
            dateStr={dateStr}
            events={rutgerEvents}
            owner="rutger"
            onClick={(e) => handleSlotClick(e, 'rutger')}
            borderRight
          />
          <Lane
            dateStr={dateStr}
            events={nadineEvents}
            owner="nadine"
            onClick={(e) => handleSlotClick(e, 'nadine')}
          />
          {/* Hour lines overlay */}
          <HourLines />
        </div>
      ) : (
        <div style={{ flex: 1, position: 'relative' }}>
          <Lane
            dateStr={dateStr}
            events={events}
            owner="both"
            onClick={(e) => handleSlotClick(e, 'both')}
          />
          <HourLines />
        </div>
      )}
    </div>
  );
}

function Lane({
  dateStr,
  events,
  owner,
  onClick,
  borderRight,
}: {
  dateStr: string;
  events: EventDTO[];
  owner: Owner;
  onClick: (e: React.MouseEvent) => void;
  borderRight?: boolean;
}) {
  const droppableId = `${dateStr}__${owner}`;
  const { setNodeRef, isOver } = useDroppable({ id: droppableId });
  const positioned = computeOverlapLayout(events.filter((e) => !e.allDay));

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      style={{
        position: 'relative',
        height: GRID_HEIGHT,
        borderRight: borderRight ? '1px dashed #E8DDD3' : undefined,
        background: isOver ? 'rgba(224,122,95,0.06)' : 'transparent',
        transition: 'background 0.12s',
        cursor: 'pointer',
      }}
    >
      {positioned.map(({ event, column, totalColumns }) => (
        <EventBlock
          key={event.virtualId ?? event.id}
          event={event}
          targetDate={dateStr}
          left={(column / totalColumns) * 100}
          width={(1 / totalColumns) * 100}
        />
      ))}
    </div>
  );
}

function HourLines() {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', gridColumn: '1 / -1' }}>
      {Array.from({ length: 24 }, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: `${(i / 24) * 100}%`,
            left: 0,
            right: 0,
            borderTop: i === 0 ? 'none' : '1px solid #F0E8E0',
          }}
        />
      ))}
    </div>
  );
}

function AllDayChip({ event, dateStr }: { event: EventDTO; dateStr: string }) {
  const { openEventModal } = useCalendarStore();
  const color = event.colorOverride ?? CATEGORIES[event.category].color;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); openEventModal(event.virtualId ?? event.id, dateStr); }}
      style={{
        background: color,
        color: '#fff',
        border: 'none',
        borderRadius: 4,
        padding: '2px 6px',
        fontSize: 11,
        fontWeight: 600,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '100%',
      }}
    >
      {event.title}
    </button>
  );
}
