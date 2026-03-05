import { Owner } from '../../types';
import { PEOPLE } from '../../constants/categories';

interface Props {
  owner: Owner;
  size?: number;
}

export function AvatarDot({ owner, size = 14 }: Props) {
  if (owner === 'both') {
    const r = PEOPLE.rutger.color;
    const n = PEOPLE.nadine.color;
    return (
      <span
        style={{
          display: 'inline-block',
          width: size,
          height: size,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${r} 50%, ${n} 50%)`,
          flexShrink: 0,
        }}
        title="Both"
      />
    );
  }

  const person = PEOPLE[owner];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '50%',
        background: person.color,
        color: '#fff',
        fontSize: size * 0.55,
        fontWeight: 700,
        flexShrink: 0,
      }}
      title={person.label}
    >
      {person.initial}
    </span>
  );
}
