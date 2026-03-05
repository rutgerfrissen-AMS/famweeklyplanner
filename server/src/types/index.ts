export type Category =
  | 'baby'
  | 'sports'
  | 'work'
  | 'household'
  | 'social'
  | 'health'
  | 'errands';

export type Owner = 'rutger' | 'nadine' | 'both';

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

// Row shape returned by node:sqlite (columns are camelCase-free, using snake_case)
export interface DBEvent {
  id: number;
  title: string;
  notes: string | null;
  date: string;
  start_time: string | null;
  end_time: string | null;
  all_day: number;
  category: string;
  owner: string;
  color_override: string | null;
  is_recurring: number;
  recurrence_rule: string | null;
  recurrence_end: string | null;
  parent_event_id: number | null;
  is_exception: number;
  exception_date: string | null;
  deleted: number;
  created_at: string;
  updated_at: string;
}
