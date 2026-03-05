import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday, isSameDay } from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { useEvents } from '../../api/events';
import { EventDTO } from '../../types';
import { CATEGORIES } from '../../constants/categories';
import { toDateString } from '../../utils/dateUtils';

const MAX_VISIBLE = 3;

export function MonthView() {
  const { currentDate, setCurrentDate, setView, openEventModal } = useCalendarStore();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const { data: events = [] } = useEvents(toDateString(gridStart), toDateString(gridEnd));

  const eventsOnDay = (dateStr: string) =>
    events.filter((e) => e.date === dateStr);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Weekday headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '2px solid #E8DDD3', flexShrink: 0 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} style={{ padding: '8px 0', textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: 'minmax(100px, 1fr)', height: '100%' }}>
          {days.map((day) => {
            const dateStr = toDateString(day);
            const dayEvents = eventsOnDay(dateStr);
            const inMonth = isSameMonth(day, currentDate);
            const today = isToday(day);
            const visible = dayEvents.slice(0, MAX_VISIBLE);
            const overflow = dayEvents.length - MAX_VISIBLE;

            return (
              <div
                key={dateStr}
                style={{
                  border: '1px solid #E8DDD3',
                  padding: '6px 8px',
                  background: today ? '#FFF0E6' : inMonth ? '#fff' : '#FAF5F0',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                  overflow: 'hidden',
                }}
                onClick={() => {
                  setCurrentDate(day);
                  setView('day');
                }}
                onMouseEnter={(e) => { if (!today) (e.currentTarget as HTMLDivElement).style.background = '#FFF8F3'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = today ? '#FFF0E6' : inMonth ? '#fff' : '#FAF5F0'; }}
              >
                <div style={{
                  fontSize: 13,
                  fontWeight: today ? 800 : 500,
                  color: today ? '#E07A5F' : inMonth ? '#2D2420' : '#BEB0A8',
                  marginBottom: 4,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  {format(day, 'd')}
                </div>

                {visible.map((ev) => (
                  <EventChip
                    key={ev.virtualId ?? ev.id}
                    event={ev}
                    dateStr={dateStr}
                    onOpen={(id, date) => { openEventModal(id, date); }}
                  />
                ))}

                {overflow > 0 && (
                  <div style={{ fontSize: 10, color: '#7A6A62', fontWeight: 600, marginTop: 2 }}>
                    +{overflow} more
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EventChip({
  event,
  dateStr,
  onOpen,
}: {
  event: EventDTO;
  dateStr: string;
  onOpen: (id: number | string, date: string) => void;
}) {
  const catCfg = CATEGORIES[event.category];
  const color = event.colorOverride ?? catCfg.color;
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onOpen(event.virtualId ?? event.id, dateStr); }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        width: '100%',
        padding: '2px 5px',
        marginBottom: 2,
        borderRadius: 4,
        border: 'none',
        background: color,
        color: '#fff',
        fontSize: 11,
        fontWeight: 600,
        cursor: 'pointer',
        textAlign: 'left',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{
        display: 'inline-block',
        width: 6,
        height: 6,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.6)',
        flexShrink: 0,
      }} />
      {event.title}
    </button>
  );
}
