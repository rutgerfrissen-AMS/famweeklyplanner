import { Category, Owner } from '../types';

export interface CategoryConfig {
  label: string;
  emoji: string;
  color: string;
  lightColor: string;
}

export const CATEGORIES: Record<Category, CategoryConfig> = {
  baby:      { label: 'Baby',          emoji: '🧒', color: '#9C7FC0', lightColor: '#EDE5F7' },
  sports:    { label: 'Sports',        emoji: '🏃', color: '#5A9E7C', lightColor: '#E0F2EA' },
  work:      { label: 'Work',          emoji: '💼', color: '#6B85C0', lightColor: '#E2E8F7' },
  household: { label: 'Household',     emoji: '🏠', color: '#D4973B', lightColor: '#FBF0DC' },
  social:    { label: 'Social',        emoji: '🎉', color: '#E0735A', lightColor: '#FAE5E0' },
  health:    { label: 'Health',        emoji: '🏥', color: '#C06F7F', lightColor: '#F5E2E7' },
  errands:   { label: 'Errands',       emoji: '🛒', color: '#5A9EA8', lightColor: '#DCF0F2' },
};

export const CATEGORY_LIST = Object.entries(CATEGORIES).map(([key, val]) => ({
  key: key as Category,
  ...val,
}));

export interface PersonConfig {
  label: string;
  color: string;
  initial: string;
}

export const PEOPLE: Record<Owner, PersonConfig> = {
  rutger: { label: 'Rutger', color: '#5A83C0', initial: 'R' },
  nadine: { label: 'Nadine', color: '#C07A9C', initial: 'N' },
  both:   { label: 'Both',   color: '#888888', initial: 'B' },
};

export const PALETTE = {
  bg:          '#FDF8F3',
  surface:     '#FFFFFF',
  surfaceRaised:'#FFF5EC',
  border:      '#E8DDD3',
  textPrimary: '#2D2420',
  textSecondary:'#7A6A62',
  accent:      '#E07A5F',
  accentHover: '#C4644A',
  todayHighlight: '#FFF0E6',
};
