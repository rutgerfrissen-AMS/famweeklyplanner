import { useSummary } from '../../api/events';
import { useCalendarStore } from '../../store/calendarStore';
import { getWeekDays, toDateString } from '../../utils/dateUtils';
import { PEOPLE } from '../../constants/categories';
import { format } from 'date-fns';

export function AtAGlance() {
  const { currentDate } = useCalendarStore();
  const days = getWeekDays(currentDate);
  const start = toDateString(days[0]);
  const end = toDateString(days[6]);

  const { data: summary } = useSummary(start, end);

  const maxCount = Math.max(
    ...days.flatMap((d) => {
      const ds = toDateString(d);
      return [
        summary?.rutger?.[ds] ?? 0,
        summary?.nadine?.[ds] ?? 0,
      ];
    }),
    1
  );

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
        This week
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {days.map((day) => {
          const ds = toDateString(day);
          const rCount = summary?.rutger?.[ds] ?? 0;
          const nCount = summary?.nadine?.[ds] ?? 0;

          return (
            <div key={ds} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <Bar value={rCount} max={maxCount} color={PEOPLE.rutger.color} />
              <Bar value={nCount} max={maxCount} color={PEOPLE.nadine.color} />
              <div style={{ fontSize: 9, color: '#7A6A62', fontWeight: 600 }}>
                {format(day, 'E')[0]}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        {(['rutger', 'nadine'] as const).map((owner) => (
          <div key={owner} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: PEOPLE[owner].color, display: 'inline-block' }} />
            <span style={{ fontSize: 10, color: '#7A6A62' }}>{PEOPLE[owner].label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ width: '100%', height: 24, background: '#F0E8E0', borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: `${pct}%`,
          background: color,
          borderRadius: 3,
          transition: 'height 0.3s ease',
          minHeight: value > 0 ? 3 : 0,
        }}
      />
    </div>
  );
}
