import { PlaceDetails } from '../types/place';

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

type AddressComponent = { longText?: string; shortText?: string; types?: string[] };

type GooglePlaceResponse = {
  formattedAddress?: string;
  addressComponents?: AddressComponent[];
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  photos?: { name: string; authorAttributions?: { displayName?: string }[] }[];
};

// Picks the first address part that matches one of the types, in order of preference
function component(
  list: AddressComponent[] | undefined,
  types: string[],
  field: 'longText' | 'shortText',
): string | null {
  for (const type of types) {
    const value = list?.find((c) => c.types?.includes(type))?.[field];
    if (value) return value;
  }
  return null;
}

// Remember results while the app is open, so reopening a cafe costs nothing
const cache = new Map<string, PlaceDetails>();

export async function fetchPlaceDetails(placeId: string): Promise<PlaceDetails> {
  const cached = cache.get(placeId);
  if (cached) return cached;
  if (!KEY) throw new Error('Missing EXPO_PUBLIC_GOOGLE_PLACES_API_KEY');

  const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: {
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask':
        'formattedAddress,addressComponents,rating,userRatingCount,regularOpeningHours,photos',
    },
  });
  if (!res.ok) throw new Error(`Places API error ${res.status}: ${await res.text()}`);

  const data = (await res.json()) as GooglePlaceResponse;
  const parts = data.addressComponents;
  const details: PlaceDetails = {
    address: data.formattedAddress ?? null,
    city: component(
      parts,
      ['locality', 'postal_town', 'sublocality_level_1', 'administrative_area_level_3'],
      'longText',
    ),
    region: component(parts, ['administrative_area_level_1'], 'shortText'),
    country: component(parts, ['country'], 'longText'),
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