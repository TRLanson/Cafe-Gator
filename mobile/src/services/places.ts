import { PlaceDetails } from '../types/place';

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

type GooglePlaceResponse = {
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  photos?: { name: string; authorAttributions?: { displayName?: string }[] }[];
};

// Remember results while the app is open, so reopening a cafe costs nothing
const cache = new Map<string, PlaceDetails>();

export async function fetchPlaceDetails(placeId: string): Promise<PlaceDetails> {
  const cached = cache.get(placeId);
  if (cached) return cached;
  if (!KEY) throw new Error('Missing EXPO_PUBLIC_GOOGLE_PLACES_API_KEY');

  const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: {
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'formattedAddress,rating,userRatingCount,regularOpeningHours,photos',
    },
  });
  if (!res.ok) throw new Error(`Places API error ${res.status}: ${await res.text()}`);

  const data = (await res.json()) as GooglePlaceResponse;
  const details: PlaceDetails = {
    address: data.formattedAddress ?? null,
    rating: data.rating ?? null,
    ratingCount: data.userRatingCount ?? null,
    openNow: data.regularOpeningHours?.openNow ?? null,
    weekdayHours: data.regularOpeningHours?.weekdayDescriptions ?? [],
    photos: (data.photos ?? []).slice(0, 6).map((p) => ({
      url: `https://places.googleapis.com/v1/${p.name}/media?maxWidthPx=800&key=${KEY}`,
      author: p.authorAttributions?.[0]?.displayName ?? null,
    })),
  };
  cache.set(placeId, details);
  return details;
}