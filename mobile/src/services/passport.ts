import { supabase } from '../lib/supabase';

export type StampData = {
  cafeId: string;
  googlePlaceId: string;
  name: string;
  visitedAt: string; // when you first marked the cafe as visited
  isNew: boolean; // collected in the last 24 hours
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Oldest stamp first. Row Level Security returns only your own visits.
export async function fetchStamps(): Promise<StampData[]> {
  const { data, error } = await supabase
    .from('visits')
    .select('first_visited_at, cafes(id, google_place_id, name)')
    .order('first_visited_at', { ascending: true });
  if (error) throw error;

  const now = Date.now();
  const stamps: StampData[] = [];
  for (const row of data ?? []) {
    const c = Array.isArray(row.cafes) ? row.cafes[0] : row.cafes;
    if (c) {
      stamps.push({
        cafeId: c.id,
        googlePlaceId: c.google_place_id,
        name: c.name,
        visitedAt: row.first_visited_at,
        isNew: now - new Date(row.first_visited_at).getTime() < DAY_MS,
      });
    }
  }
  return stamps;
}