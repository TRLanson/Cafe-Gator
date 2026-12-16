export const STAMPS_PER_PAGE = 2;
export const STAMPS_PER_SPREAD = STAMPS_PER_PAGE * 2;

// A "spread" is the two pages you see at once. There is always at least one.
export function spreadCount(stampCount: number): number {
  return Math.max(1, Math.ceil(stampCount / STAMPS_PER_SPREAD));
}

export function spreadOfStamp(index: number): number {
  return Math.floor(index / STAMPS_PER_SPREAD);
}

export function stampsOnSpread<T>(stamps: T[], spread: number): { left: T[]; right: T[] } {
  const start = spread * STAMPS_PER_SPREAD;
  return {
    left: stamps.slice(start, start + STAMPS_PER_PAGE),
    right: stamps.slice(start + STAMPS_PER_PAGE, start + STAMPS_PER_SPREAD),
  };
}

// Index of the first stamp whose cafe name contains the search text, or -1
export function findStampIndex(stamps: { name: string }[], query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return -1;
  return stamps.findIndex((s) => s.name.toLowerCase().includes(q));
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Passport style: 05 DEC 2026
export function formatStampDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return h >>> 0;
}

export type StampLook = {
  shape: 'round' | 'rect';
  ink: 'black' | 'red' | 'green';
  tilt: number; // degrees, between -8 and 8
};

const SHAPES: StampLook['shape'][] = ['round', 'rect'];
const INKS: StampLook['ink'][] = ['black', 'red', 'green'];

// The same cafe always gets the same look
export function stampLook(id: string): StampLook {
  const h = hashString(id);
  return {
    shape: SHAPES[(h >>> 8) % SHAPES.length],
    ink: INKS[(h >>> 11) % INKS.length],
    tilt: ((h >>> 4) % 17) - 8,
  };
}