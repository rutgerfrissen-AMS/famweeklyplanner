import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { CategoryBadge } from '../ui/CategoryBadge';
import { AvatarDot } from '../ui/AvatarDot';
import { EventEditForm } from './EventEditForm';
import { RecurrenceScopeDialog } from './RecurrenceScopeDialog';
import { useCalendarStore } from '../../store/calendarStore';
import { useUpdateEvent, useDeleteEvent } from '../../api/events';
import { EventDTO, EditScope, CreateEventPayload } from '../../types';
import { CATEGORIES, PEOPLE } from '../../constants/categories';

interface Props {
  event: EventDTO;
}

export function EventModal({ event }: Props) {
  const { closeModal, selectedEventTargetDate } = useCalendarStore();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [scopeDialog, setScopeDialog] = useState<'edit' | 'delete' | null>(null);
  const [pendingPayload, setPendingPayload] = useState<CreateEventPayload | null>(null);

  const catCfg = CATEGORIES[event.category];
  const color = event.colorOverride ?? catCfg.color;

  const handleEdit = (payload: CreateEventPayload) => {
    if (event.isRecurring) {
      setPendingPayload(payload);
      setScopeDialog('edit');
    } else {
      doUpdate(payload, 'all');
    }
  };

  const handleDelete = () => {
    if (event.isRecurring) {
      setScopeDialog('delete');
    } else {
      doDelete('all');
    }
  };

  const doUpdate = async (payload: CreateEventPayload, scope: EditScope) => {
    const id = event.parentEventId ?? event.id;
    await updateEvent.mutateAsync({
      id,
      payload: { ...payload, targetDate: selectedEventTargetDate ?? event.date },
      scope,
    });
    closeModal();
  };

  const doDelete = async (scope: EditScope) => {
    const id = event.parentEventId ?? event.id;
    await deleteEvent.mutateAsync({
      id,
      scope,
      targetDate: selectedEventTargetDate ?? event.date,
    });
    closeModal();
  };

  if (scopeDialog) {
    return (
      <RecurrenceScopeDialog
        mode={scopeDialog}
        onSelect={(scope) => {
          setScopeDialog(null);
          if (scopeDialog === 'edit' && pendingPayload) doUpdate(pendingPayload, scope);
          else if (scopeDialog === 'delete') doDelete(scope);
        }}
        onClose={() => setScopeDialog(null)}
      />
    );
  }

  if (mode === 'edit') {
    return (
      <Modal onClose={closeModal}>
        <div style={{ padding: '20px 24px 0', borderBottom: '1px solid #E8DDD3', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 16, color: '#2D2420' }}>Edit event</h3>
          <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#7A6A62' }}>×</button>
        </div>
        <EventEditForm
          initial={event}
          onSave={handleEdit}
          onCancel={() => setMode('view')}
          isSaving={updateEvent.isPending}
        />
      </Modal>
    );
  }

  return (
    <Modal onClose={closeModal}>
      {/* Color bar header */}
      <div style={{ background: color, borderRadius: '16px 16px 0 0', padding: '20px 24px', position: 'relative' }}>
        <button
          onClick={closeModal}
          style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(255,255,255,0.25)', border: 'none', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', fontSize: 16, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          ×
        </button>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, marginBottom: 6, paddingRight: 32 }}>{event.title}</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <AvatarDot owner={event.owner} size={18} />
          <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13 }}>{PEOPLE[event.owner].label}</span>
        </div>
      </div>

      <div style={{ padding: 24 }}>
        {/* Date/time */}
        <Row icon="📅">
          <span style={{ fontWeight: 600 }}>{event.date}</span>
          {!event.allDay && event.startTime && (
            <span style={{ color: '#7A6A62' }}> · {event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}</span>
          )}
          {event.allDay && <span style={{ color: '#7A6A62' }}> · All day</span>}
        </Row>

        {/* Category */}
        <Row icon={catCfg.emoji}>
          <CategoryBadge category={event.category} />
        </Row>

        {/* Recurring */}
        {event.isRecurring && (
          <Row icon="🔁">
            <span style={{ color: '#7A6A62', fontSize: 13 }}>
              Repeating event{event.recurrenceEnd ? ` until ${event.recurrenceEnd}` : ''}
            </span>
          </Row>
        )}

        {/* Notes */}
        {event.notes && (
          <Row icon="📝">
            <span style={{ color: '#7A6A62', fontSize: 14, whiteSpace: 'pre-wrap' }}>{event.notes}</span>
          </Row>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleteEvent.isPending}>
            {deleteEvent.isPending ? 'Deleting…' : 'Delete'}
          </Button>
          <Button variant="primary" size="sm" onClick={() => setMode('edit')}>
            Edit
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Row({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
      <span style={{ fontSize: 16, lineHeight: '22px' }}>{icon}</span>
      <div style={{ flex: 1, fontSize: 14, color: '#2D2420', lineHeight: '22px' }}>{children}</div>
    </div>
  );
}
