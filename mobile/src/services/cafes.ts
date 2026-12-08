import { supabase } from '../lib/supabase';
import { Cafe } from '../types/cafe';

export type Bounds = { south: number; north: number; west: number; east: number };

// Only the cafes inside the visible part of the map
export async function fetchCafesInBounds(bounds: Bounds, limit: number): Promise<Cafe[]> {
  const { data, error } = await supabase
    .from('cafes')
    .select('id, google_place_id, name, latitude, longitude')
    .gte('latitude', bounds.south)
    .lte('latitude', bounds.north)
    .gte('longitude', bounds.west)
    .lte('longitude', bounds.east)
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    googlePlaceId: row.google_place_id,
    name: row.name,
    latitude: row.latitude,
    longitude: row.longitude,
  }));
}

// Row Level Security makes this return only the signed-in user's visits
export async function fetchVisitedCafeIds(): Promise<string[]> {
  const { data, error } = await supabase.from('visits').select('cafe_id');
  if (error) throw error;
  return (data ?? []).map((row) => row.cafe_id);
}

export async function markVisited(userId: string, cafeId: string) {
  const { error } = await supabase.from('visits').insert({ user_id: userId, cafe_id: cafeId });
  if (error && error.code !== '23505') throw error; // 23505 = already marked
}

export async function unmarkVisited(userId: string, cafeId: string) {
  const { error } = await supabase
    .from('visits')
    .delete()
    .eq('user_id', userId)
    .eq('cafe_id', cafeId);
  if (error) throw error;
}