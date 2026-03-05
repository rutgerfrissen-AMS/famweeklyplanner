import { useCalendarStore } from '../../store/calendarStore';
import { CATEGORIES, CATEGORY_LIST, PEOPLE } from '../../constants/categories';
import { Category, Owner } from '../../types';

export function FilterBar() {
  const { activeOwners, activeCategories, toggleOwner, toggleCategory } = useCalendarStore();

  return (
    <div>
      {/* Person filter */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
          People
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(['rutger', 'nadine'] as Owner[]).map((o) => {
            const active = activeOwners.has(o);
            const person = PEOPLE[o];
            return (
              <button
                key={o}
                onClick={() => toggleOwner(o)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 8px',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? person.color + '18' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: active ? person.color : '#D0C8C2',
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: active ? person.color : '#BEB0A8' }}>
                  {person.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filter */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#7A6A62', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
          Categories
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {CATEGORY_LIST.map(({ key, label, emoji, color }) => {
            const active = activeCategories.has(key);
            return (
              <button
                key={key}
                onClick={() => toggleCategory(key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? color + '18' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: active ? color : '#D0C8C2',
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: active ? '#2D2420' : '#BEB0A8' }}>
                  {emoji} {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
