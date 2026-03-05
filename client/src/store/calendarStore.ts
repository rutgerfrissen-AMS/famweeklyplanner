import { create } from 'zustand';
import { CalendarView, Category, Owner, QuickAddSlot } from '../types';

interface CalendarStore {
  // Navigation
  currentDate: Date;
  view: CalendarView;

  // Filters
  activeOwners: Set<Owner>;
  activeCategories: Set<Category>;

  // Modal state
  selectedEventId: number | string | null;
  selectedEventTargetDate: string | null; // for recurring event occurrence identification
  quickAddSlot: QuickAddSlot | null;

  // Actions
  setCurrentDate: (d: Date) => void;
  setView: (v: CalendarView) => void;
  goToToday: () => void;
  goForward: () => void;
  goBackward: () => void;
  toggleOwner: (o: Owner) => void;
  toggleCategory: (c: Category) => void;
  openEventModal: (id: number | string, targetDate?: string) => void;
  openQuickAdd: (slot: QuickAddSlot) => void;
  closeModal: () => void;
}

export const useCalendarStore = create<CalendarStore>((set, get) => ({
  currentDate: new Date(),
  view: 'week',

  activeOwners: new Set<Owner>(['rutger', 'nadine', 'both']),
  activeCategories: new Set<Category>(['baby', 'sports', 'work', 'household', 'social', 'health', 'errands']),

  selectedEventId: null,
  selectedEventTargetDate: null,
  quickAddSlot: null,

  setCurrentDate: (d) => set({ currentDate: d }),
  setView: (v) => set({ view: v }),

  goToToday: () => set({ currentDate: new Date() }),

  goForward: () => {
    const { currentDate, view } = get();
    const d = new Date(currentDate);
    if (view === 'week') d.setDate(d.getDate() + 7);
    else if (view === 'day') d.setDate(d.getDate() + 1);
    else d.setMonth(d.getMonth() + 1);
    set({ currentDate: d });
  },

  goBackward: () => {
    const { currentDate, view } = get();
    const d = new Date(currentDate);
    if (view === 'week') d.setDate(d.getDate() - 7);
    else if (view === 'day') d.setDate(d.getDate() - 1);
    else d.setMonth(d.getMonth() - 1);
    set({ currentDate: d });
  },

  toggleOwner: (o) => {
    const next = new Set(get().activeOwners);
    if (next.has(o)) next.delete(o);
    else next.add(o);
    set({ activeOwners: next });
  },

  toggleCategory: (c) => {
    const next = new Set(get().activeCategories);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    set({ activeCategories: next });
  },

  openEventModal: (id, targetDate) => set({ selectedEventId: id, selectedEventTargetDate: targetDate ?? null, quickAddSlot: null }),
  openQuickAdd: (slot) => set({ quickAddSlot: slot, selectedEventId: null }),
  closeModal: () => set({ selectedEventId: null, selectedEventTargetDate: null, quickAddSlot: null }),
}));
