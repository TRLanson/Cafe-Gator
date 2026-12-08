export type PlacePhoto = { url: string; author: string | null };

export type PlaceDetails = {
  address: string | null;
  rating: number | null;
  ratingCount: number | null;
  openNow: boolean | null;
  weekdayHours: string[]; // Monday first, e.g. "Monday: 7:00 AM – 6:00 PM"
  photos: PlacePhoto[];
};