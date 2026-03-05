const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface Props {
  showSplitHeader?: boolean;
}

export function TimeGutter({ showSplitHeader = false }: Props) {
  return (
    <div style={{
      width: 56,
      flexShrink: 0,
      borderRight: '1px solid #E8DDD3',
      position: 'relative',
    }}>
      {/* Spacer for split-lane person header */}
      {showSplitHeader && (
        <div style={{ height: 28, borderBottom: '1px solid #E8DDD3' }} />
      )}
      <div style={{ position: 'relative', height: 1440 }}>
        {HOURS.map((h) => (
          <div
            key={h}
            style={{
              position: 'absolute',
              top: `${(h / 24) * 100}%`,
              left: 0,
              right: 0,
              paddingRight: 8,
              textAlign: 'right',
              fontSize: 10,
              color: '#7A6A62',
              fontWeight: 500,
              transform: 'translateY(-7px)',
            }}
          >
            {h === 0 ? '' : `${String(h).padStart(2, '0')}:00`}
          </div>
        ))}
      </div>
    </div>
  );
}
