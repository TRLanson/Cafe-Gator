import { Origin } from '../types/search';

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

export type LocationSuggestion = { placeId: string; label: string };

type AutocompleteResponse = {
  suggestions?: { placePrediction?: { placeId: string; text: { text: string } } }[];
};

// Groups the typing and the final pick into one billed "session"
export function newSessionToken(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r % 4) + 8).toString(16);
  });
}

export async function searchLocations(
  input: string,
  sessionToken: string,
): Promise<LocationSuggestion[]> {
  if (!KEY) throw new Error('Missing EXPO_PUBLIC_GOOGLE_PLACES_API_KEY');
  const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text',
    },
    body: JSON.stringify({ input, sessionToken, includedRegionCodes: ['ca'] }),
  });
  if (!res.ok) throw new Error(`Autocomplete error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as AutocompleteResponse;

  const out: LocationSuggestion[] = [];
  for (const s of data.suggestions ?? []) {
    const p = s.placePrediction;
    if (p) out.push({ placeId: p.placeId, label: p.text.text });
  }
  return out.slice(0, 5);
}

export async function fetchPlaceLocation(
  placeId: string,
  sessionToken: string,
  label: string,
): Promise<Origin> {
  if (!KEY) throw new Error('Missing EXPO_PUBLIC_GOOGLE_PLACES_API_KEY');
  const res = await fetch(
    `https://places.googleapis.com/v1/places/${placeId}?sessionToken=${encodeURIComponent(sessionToken)}`,
    { headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'location' } },
  );
  if (!res.ok) throw new Error(`Place lookup error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { location?: { latitude: number; longitude: number } };
  if (!data.location) throw new Error('That place has no location');
  return {
    label: label.split(',')[0].trim(),
    latitude: data.location.latitude,
    longitude: data.location.longitude,
  };
}