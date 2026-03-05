import { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const VARIANTS = {
  primary:   { background: '#E07A5F', color: '#fff', border: 'none', hoverBg: '#C4644A' },
  secondary: { background: '#FFF5EC', color: '#2D2420', border: '1px solid #E8DDD3', hoverBg: '#FDE9D8' },
  ghost:     { background: 'transparent', color: '#7A6A62', border: 'none', hoverBg: '#F5EFE9' },
  danger:    { background: '#fff', color: '#C06F7F', border: '1px solid #C06F7F', hoverBg: '#F5E2E7' },
};

export function Button({ variant = 'secondary', size = 'md', children, style, ...rest }: Props) {
  const v = VARIANTS[variant];
  return (
    <button
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: size === 'sm' ? '5px 10px' : '8px 16px',
        borderRadius: 8,
        fontSize: size === 'sm' ? 12 : 14,
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'background 0.15s, opacity 0.15s',
        background: v.background,
        color: v.color,
        border: v.border,
        ...style,
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = v.hoverBg; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = v.background; }}
      {...rest}
    >
      {children}
    </button>
  );
}
