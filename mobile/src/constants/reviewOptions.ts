export type Option = { value: string; label: string };

export const WIFI: Option[] = [
  { value: 'none', label: 'No free wifi' },
  { value: 'weak', label: 'Weak' },
  { value: 'decent', label: 'Decent' },
  { value: 'fast', label: 'Fast' },
];
export const OUTLETS: Option[] = [
  { value: 'none', label: 'None' },
  { value: 'few', label: 'A few' },
  { value: 'some', label: 'Some' },
  { value: 'plenty', label: 'Plenty' },
];
export const TABLE_SIZE: Option[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];
export const NOISE: Option[] = [
  { value: 'quiet', label: 'Quiet' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'loud', label: 'Loud' },
];
export const CROWD: Option[] = [
  { value: 'quiet', label: 'Usually quiet' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'busy', label: 'Usually busy' },
];
export const YES_NO: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

export const VIBE_TAGS = [
  'Cozy',
  'Rustic',
  'Modern',
  'Minimal',
  'Bright',
  'Quiet',
  'Lively',
  'Study-friendly',
  'Aesthetic',
  'Plant-filled',
  'Artsy',
  'Warm',
];
export const MAX_VIBE_TAGS = 4;

export const RATING_CATEGORIES = [
  { key: 'coffee', label: 'Coffee quality' },
  { key: 'matcha', label: 'Matcha quality' },
  { key: 'interior', label: 'Interior design' },
  { key: 'food', label: 'Food & pastries' },
  { key: 'seating', label: 'Seating comfort' },
  { key: 'value_for_money', label: 'Value for money' },
] as const;

export type RatingKey = (typeof RATING_CATEGORIES)[number]['key'];

export function labelFor(options: Option[], value: string | null | undefined): string | null {
  return options.find((o) => o.value === value)?.label ?? null;
}