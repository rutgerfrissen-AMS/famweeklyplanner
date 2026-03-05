import { useCalendarStore } from '../../store/calendarStore';
import { Button } from '../ui/Button';
import { format } from 'date-fns';
import { weekRangeLabel } from '../../utils/dateUtils';
import { CalendarView } from '../../types';

interface Props {
  onNewEvent: () => void;
}

export function TopBar({ onNewEvent }: Props) {
  const { view, setView, currentDate, goToToday, goForward, goBackward } = useCalendarStore();

  const title =
    view === 'week' ? weekRangeLabel(currentDate)
    : view === 'day' ? format(currentDate, 'd MMMM yyyy')
    : format(currentDate, 'MMMM yyyy');

  return (
    <header style={{
      height: 60,
      borderBottom: '1px solid #E8DDD3',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 16,
      background: '#FDF8F3',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ fontSize: 18, fontWeight: 800, color: '#E07A5F', letterSpacing: '-0.02em', marginRight: 8 }}>
        📅 FamPlan
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <NavButton onClick={goBackward} title="Previous">‹</NavButton>
        <Button variant="secondary" size="sm" onClick={goToToday} style={{ padding: '4px 12px' }}>
          Today
        </Button>
        <NavButton onClick={goForward} title="Next">›</NavButton>
      </div>

      {/* Current date range */}
      <div style={{ fontSize: 16, fontWeight: 700, color: '#2D2420', flex: 1 }}>
        {title}
      </div>

      {/* View switcher */}
      <div style={{ display: 'flex', border: '1.5px solid #E8DDD3', borderRadius: 8, overflow: 'hidden' }}>
        {(['week', 'day', 'month'] as CalendarView[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            style={{
              padding: '5px 14px',
              border: 'none',
              background: view === v ? '#E07A5F' : 'transparent',
              color: view === v ? '#fff' : '#7A6A62',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'background 0.15s',
              borderRight: v !== 'month' ? '1px solid #E8DDD3' : 'none',
            }}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Add event button */}
      <Button variant="primary" onClick={onNewEvent} style={{ gap: 6 }}>
        <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
        Add event
      </Button>
    </header>
  );
}

function NavButton({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 30,
        height: 30,
        border: '1.5px solid #E8DDD3',
        borderRadius: 8,
        background: '#fff',
        cursor: 'pointer',
        fontSize: 18,
        color: '#7A6A62',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 300,
        transition: 'background 0.1s',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#F5EFE9'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#fff'; }}
    >
      {children}
    </button>
  );
}
