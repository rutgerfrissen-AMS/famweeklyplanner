export type Category =
  | 'baby'
  | 'sports'
  | 'work'
  | 'household'
  | 'social'
  | 'health'
  | 'errands';

export type Owner = 'rutger' | 'nadine' | 'both';

export type CalendarView = 'week' | 'day' | 'month';

export type EditScope = 'this' | 'thisAndFuture' | 'all';

export interface EventDTO {
  id: number;
  title: string;
  notes: string | null;
  date: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  category: Category;
  owner: Owner;
  colorOverride: string | null;
  isRecurring: boolean;
  recurrenceRule: string | null;
  recurrenceEnd: string | null;
  parentEventId: number | null;
  isException: boolean;
  exceptionDate: string | null;
  deleted: boolean;
  virtualId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventPayload {
  title: string;
  notes?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  allDay?: boolean;
  category?: Category;
  owner?: Owner;
  colorOverride?: string | null;
  isRecurring?: boolean;
  recurrenceRule?: string | null;
  recurrenceEnd?: string | null;
}

export interface UpdateEventPayload extends Partial<CreateEventPayload> {
  targetDate?: string;
}

export interface QuickAddSlot {
  date: string;
  time: string;
  owner: Owner;
}
