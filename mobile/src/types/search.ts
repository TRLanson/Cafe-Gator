export type LatLng = { latitude: number; longitude: number };

// A place the person chose as "where I am" (we never track real location)
export type Origin = LatLng & { label: string };