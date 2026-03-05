import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isToday, isSameDay } from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { getWeekDays, toDateString } from '../../utils/dateUtils';

export function MiniMonth() {
  const { currentDate, setCurrentDate } = useCalendarStore();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const weekDays = getWeekDays(currentDate);

  return (
    <div style={{ padding: '0 0 16px' }}>
      {/* Month / Year header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#2D2420' }}>{format(currentDate, 'MMMM yyyy')}</span>
      </div>

      {/* Weekday labels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 2 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 9, fontWeight: 700, color: '#BEB0A8', padding: '2px 0' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
        {days.map((day) => {
          const inMonth = isSameMonth(day, currentDate);
          const today = isToday(day);
          const isCurrentWeek = weekDays.some((wd) => isSameDay(wd, day));
          const isSelected = isSameDay(day, currentDate);

          return (
            <button
              key={day.toISOString()}
              onClick={() => setCurrentDate(day)}
              style={{
                width: '100%',
                aspectRatio: '1',
                border: 'none',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: today ? 800 : isCurrentWeek ? 600 : 400,
                cursor: 'pointer',
                background: today
                  ? '#E07A5F'
                  : isSelected
                  ? '#FFF0E6'
                  : isCurrentWeek
                  ? '#FFF5EC'
                  : 'transparent',
                color: today ? '#fff' : inMonth ? '#2D2420' : '#C8BAB2',
              }}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
