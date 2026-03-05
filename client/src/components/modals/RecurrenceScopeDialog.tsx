import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { EditScope } from '../../types';

interface Props {
  mode: 'edit' | 'delete';
  onSelect: (scope: EditScope) => void;
  onClose: () => void;
}

export function RecurrenceScopeDialog({ mode, onSelect, onClose }: Props) {
  const label = mode === 'edit' ? 'edit' : 'delete';

  return (
    <Modal onClose={onClose} width={360}>
      <div style={{ padding: 28 }}>
        <h3 style={{ margin: '0 0 8px', color: '#2D2420', fontSize: 17 }}>
          {mode === 'edit' ? 'Edit recurring event' : 'Delete recurring event'}
        </h3>
        <p style={{ margin: '0 0 20px', color: '#7A6A62', fontSize: 14 }}>
          Which events do you want to {label}?
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <ScopeOption
            title="This event"
            description="Only this occurrence will be affected."
            onClick={() => onSelect('this')}
          />
          <ScopeOption
            title="This and following events"
            description="This and all future occurrences will be affected."
            onClick={() => onSelect('thisAndFuture')}
          />
          <ScopeOption
            title="All events"
            description="All occurrences in the series will be affected."
            onClick={() => onSelect('all')}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}

function ScopeOption({ title, description, onClick }: { title: string; description: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        padding: '12px 14px',
        borderRadius: 10,
        border: '1.5px solid #E8DDD3',
        background: '#fff',
        cursor: 'pointer',
        transition: 'background 0.12s, border-color 0.12s',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = '#FFF5EC';
        (e.currentTarget as HTMLButtonElement).style.borderColor = '#E07A5F';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = '#fff';
        (e.currentTarget as HTMLButtonElement).style.borderColor = '#E8DDD3';
      }}
    >
      <div style={{ fontWeight: 600, color: '#2D2420', fontSize: 14, marginBottom: 2 }}>{title}</div>
      <div style={{ color: '#7A6A62', fontSize: 12 }}>{description}</div>
    </button>
  );
}
