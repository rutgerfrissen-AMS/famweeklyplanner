import { MiniMonth } from '../sidebar/MiniMonth';
import { FilterBar } from '../sidebar/FilterBar';
import { AtAGlance } from '../sidebar/AtAGlance';

export function Sidebar() {
  return (
    <aside style={{
      width: 220,
      flexShrink: 0,
      borderRight: '1px solid #E8DDD3',
      background: '#FDF8F3',
      overflowY: 'auto',
      padding: '16px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}>
      <MiniMonth />
      <div style={{ height: 1, background: '#E8DDD3', margin: '4px 0' }} />
      <AtAGlance />
      <div style={{ height: 1, background: '#E8DDD3', margin: '4px 0' }} />
      <FilterBar />
    </aside>
  );
}
