import { useState } from 'react';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { CalendarView } from '../calendar/CalendarView';
import { EventModal } from '../modals/EventModal';
import { QuickAddForm } from '../modals/QuickAddForm';
import { EventEditForm } from '../modals/EventEditForm';
import { Modal } from '../ui/Modal';
import { useCalendarStore } from '../../store/calendarStore';
import { useEvents, useCreateEvent } from '../../api/events';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { getWeekDays, toDateString } from '../../utils/dateUtils';
import { EventDTO } from '../../types';

export function AppShell() {
  const {
    selectedEventId,
    quickAddSlot,
    closeModal,
    openQuickAdd,
    currentDate,
  } = useCalendarStore();
  const createEvent = useCreateEvent();

  const [showNewEvent, setShowNewEvent] = useState(false);

  const handleNewEvent = () => setShowNewEvent(true);

  useKeyboardShortcuts(handleNewEvent);

  // Fetch events to find selected event by ID
  const days = getWeekDays(currentDate);
  const start = toDateString(days[0]);
  const end = toDateString(days[6]);
  const { data: events = [] } = useEvents(start, end);

  const selectedEvent = selectedEventId != null
    ? events.find((e) => (e.virtualId ?? String(e.id)) === String(selectedEventId))
    : null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#FDF8F3',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      color: '#2D2420',
    }}>
      <TopBar onNewEvent={handleNewEvent} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <CalendarView />
        </main>
      </div>

      {/* Modals */}
      {selectedEvent && <EventModal event={selectedEvent} />}
      {quickAddSlot && <QuickAddForm />}

      {showNewEvent && (
        <Modal onClose={() => setShowNewEvent(false)}>
          <div style={{ padding: '20px 24px 0', borderBottom: '1px solid #E8DDD3', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 16, color: '#2D2420' }}>New event</h3>
            <button onClick={() => setShowNewEvent(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#7A6A62' }}>×</button>
          </div>
          <EventEditForm
            onSave={async (payload) => {
              await createEvent.mutateAsync(payload);
              setShowNewEvent(false);
            }}
            onCancel={() => setShowNewEvent(false)}
            isSaving={createEvent.isPending}
          />
        </Modal>
      )}
    </div>
  );
}
