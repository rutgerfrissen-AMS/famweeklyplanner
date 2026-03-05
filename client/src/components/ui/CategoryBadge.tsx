import { Category } from '../../types';
import { CATEGORIES } from '../../constants/categories';

interface Props {
  category: Category;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: Props) {
  const cfg = CATEGORIES[category];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: size === 'sm' ? '2px 6px' : '3px 8px',
        borderRadius: 12,
        background: cfg.lightColor,
        color: cfg.color,
        fontSize: size === 'sm' ? 11 : 12,
        fontWeight: 600,
      }}
    >
      <span>{cfg.emoji}</span>
      <span>{cfg.label}</span>
    </span>
  );
}
