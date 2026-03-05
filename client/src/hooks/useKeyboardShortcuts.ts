import { useEffect } from 'react';
import { useCalendarStore } from '../store/calendarStore';

export function useKeyboardShortcuts(onNewEvent: () => void) {
  const { goToToday, goForward, goBackward, closeModal, selectedEventId, quickAddSlot } = useCalendarStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;
      if (isInput) return;

      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 't' || e.key === 'T') {
        goToToday();
      } else if (e.key === 'n' || e.key === 'N') {
        if (!selectedEventId && !quickAddSlot) onNewEvent();
      } else if (e.key === 'ArrowRight') {
        goForward();
      } else if (e.key === 'ArrowLeft') {
        goBackward();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [goToToday, goForward, goBackward, closeModal, onNewEvent, selectedEventId, quickAddSlot]);
}
