import { supabase } from '../lib/supabase';
import { Cafe } from '../types/cafe';
import { Bounds } from './cafes';

// Matches anywhere in the name, ignoring capitals. Optionally limited to a box on the map.
export async function searchCafesByName(query: string, within?: Bounds): Promise<Cafe[]> {
  // Treat %, _ and \ as plain letters instead of search wildcards
  const pattern = `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

  let request = supabase
    .from('cafes')
    .select('id, google_place_id, name, latitude, longitude')
    .ilike('name', pattern)
    .limit(60);

  if (within) {
    request = request
      .gte('latitude', within.south)
      .lte('latitude', within.north)
      .gte('longitude', within.west)
      .lte('longitude', within.east);
  }

  const { data, error } = await request;
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    googlePlaceId: row.google_place_id,
    name: row.name,
    latitude: row.latitude,
    longitude: row.longitude,
  }));
}