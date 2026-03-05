import { useDraggable } from '@dnd-kit/core';
import { EventDTO } from '../../types';
import { AvatarDot } from '../ui/AvatarDot';
import { CATEGORIES } from '../../constants/categories';
import { eventGridPosition } from '../../utils/dateUtils';
import { useCalendarStore } from '../../store/calendarStore';

interface Props {
  event: EventDTO;
  left?: number;   // percentage 0–100
  width?: number;  // percentage 0–100
  targetDate: string;
}

export function EventBlock({ event, left = 0, width = 100, targetDate }: Props) {
  const { openEventModal } = useCalendarStore();

  const eventId = event.virtualId ?? String(event.id);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `event-${eventId}`,
    data: { event, targetDate },
  });

  if (event.allDay) return null; // all-day events handled separately

  const { top, height } = eventGridPosition(
    event.startTime ?? '00:00',
    event.endTime ?? '01:00'
  );

  const catCfg = CATEGORIES[event.category];
  const bgColor = event.colorOverride ?? catCfg.color;

  const style: React.CSSProperties = {
    position: 'absolute',
    top: `${top}%`,
    height: `${Math.max(height, (30 / 1440) * 100)}%`,
    left: `${left}%`,
    width: `${width - 1}%`,
    minWidth: 0,
    boxSizing: 'border-box',
    background: bgColor,
    borderRadius: 6,
    padding: '3px 6px',
    cursor: 'grab',
    overflow: 'hidden',
    zIndex: isDragging ? 50 : 10,
    opacity: isDragging ? 0.6 : 1,
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    boxShadow: '0 1px 4px rgba(45,36,32,0.15)',
    transition: isDragging ? 'none' : 'opacity 0.12s, box-shadow 0.12s',
    userSelect: 'none',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        openEventModal(event.virtualId ?? event.id, targetDate);
      }}
      onMouseEnter={(el) => {
        if (!isDragging) {
          (el.currentTarget as HTMLDivElement).style.boxShadow = '0 3px 12px rgba(45,36,32,0.25)';
          (el.currentTarget as HTMLDivElement).style.zIndex = '20';
        }
      }}
      onMouseLeave={(el) => {
        (el.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 4px rgba(45,36,32,0.15)';
        (el.currentTarget as HTMLDivElement).style.zIndex = '10';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 3 }}>
        <span style={{
          color: '#fff',
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.3,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical' as const,
        }}>
          {event.title}
        </span>
        <AvatarDot owner={event.owner} size={12} />
      </div>
      {event.startTime && height > (30 / 1440) * 100 && (
        <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 10, marginTop: 1 }}>
          {event.startTime}
        </div>
      )}
    </div>
  );
}
