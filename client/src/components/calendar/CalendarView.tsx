import { useCalendarStore } from '../../store/calendarStore';
import { WeekView } from './WeekView';
import { DayView } from './DayView';
import { MonthView } from './MonthView';

export function CalendarView() {
  const { view } = useCalendarStore();

  return (
    <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
      {view === 'week' && <WeekView />}
      {view === 'day' && <DayView />}
      {view === 'month' && <MonthView />}
    </div>
  );
}
