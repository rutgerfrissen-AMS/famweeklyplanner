import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EventDTO, CreateEventPayload, UpdateEventPayload, EditScope } from '../types';

const BASE = '/api/events';

// ─── Fetch functions ───────────────────────────────────────────────────────────

async function fetchEvents(start: string, end: string, owner?: string, category?: string): Promise<EventDTO[]> {
  const params = new URLSearchParams({ start, end });
  if (owner) params.set('owner', owner);
  if (category) params.set('category', category);
  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error('Failed to fetch events');
  return res.json();
}

async function fetchSummary(start: string, end: string): Promise<Record<string, Record<string, number>>> {
  const res = await fetch(`${BASE}/summary?start=${start}&end=${end}`);
  if (!res.ok) throw new Error('Failed to fetch summary');
  return res.json();
}

async function createEvent(payload: CreateEventPayload): Promise<EventDTO> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create event');
  return res.json();
}

async function updateEvent(
  id: number,
  payload: UpdateEventPayload,
  scope: EditScope = 'all'
): Promise<EventDTO> {
  const res = await fetch(`${BASE}/${id}?scope=${scope}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update event');
  return res.json();
}

async function deleteEvent(id: number, scope: EditScope = 'all', targetDate?: string): Promise<void> {
  const params = new URLSearchParams({ scope });
  if (targetDate) params.set('targetDate', targetDate);
  const res = await fetch(`${BASE}/${id}?${params}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete event');
}

// ─── React Query hooks ────────────────────────────────────────────────────────

export function useEvents(start: string, end: string, owner?: string, category?: string) {
  return useQuery({
    queryKey: ['events', start, end, owner, category],
    queryFn: () => fetchEvents(start, end, owner, category),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSummary(start: string, end: string) {
  return useQuery({
    queryKey: ['summary', start, end],
    queryFn: () => fetchSummary(start, end),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload, scope }: { id: number; payload: UpdateEventPayload; scope?: EditScope }) =>
      updateEvent(id, payload, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, scope, targetDate }: { id: number; scope?: EditScope; targetDate?: string }) =>
      deleteEvent(id, scope, targetDate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });
}
