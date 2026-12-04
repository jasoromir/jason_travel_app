import type { Category, CategoryId } from './types'

export const CATEGORIES: Category[] = [
  {
    id: 'sleep',
    label: 'Sleep',
    color: '#8f7fd4',
    glyph: '☾',
    blurb: 'Hammocks, fincas, one or two soft landings',
  },
  { id: 'eat', label: 'Eat', color: '#cf5f36', glyph: '✻', blurb: 'Markets, fondas, ceviche carts' },
  { id: 'see', label: 'See', color: '#d9a13c', glyph: '◈', blurb: 'Miradors, plazas, ruins' },
  { id: 'hike', label: 'Hike', color: '#38a37f', glyph: '△', blurb: 'Trails, summits, cloud forest' },
  { id: 'water', label: 'Water', color: '#3ba9c4', glyph: '≈', blurb: 'Reefs, snorkel, dive, rivers' },
  { id: 'beach', label: 'Beach', color: '#e8c07a', glyph: '◒', blurb: 'Sand, swims and where not to swim' },
  { id: 'spirit', label: 'Spirit', color: '#a67cc9', glyph: '✧', blurb: 'Sacred ground, ceremony, silence' },
  { id: 'culture', label: 'Culture', color: '#d2607f', glyph: '❋', blurb: 'Barrios, music, craft, memory' },
  { id: 'adventure', label: 'Adventure', color: '#e0763a', glyph: '⚡', blurb: 'Rope, wind, whitewater, caves' },
  { id: 'wellness', label: 'Wellness', color: '#7fc5a8', glyph: '❍', blurb: 'Yoga, thermals, doing nothing' },
  { id: 'travel', label: 'Move', color: '#7c8f92', glyph: '→', blurb: 'Buses, boats, planes, mototaxis' },
]

export const CATEGORY_MAP: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>

export const catColor = (id: CategoryId) => CATEGORY_MAP[id]?.color ?? '#9aa198'
export const catGlyph = (id: CategoryId) => CATEGORY_MAP[id]?.glyph ?? '•'
export const catLabel = (id: CategoryId) => CATEGORY_MAP[id]?.label ?? id
