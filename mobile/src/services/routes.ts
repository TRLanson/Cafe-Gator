import { LatLng, TravelTimes } from '../types/search';

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

type Mode = 'DRIVE' | 'TRANSIT' | 'WALK';

// Remember results while the app is open, so reopening a cafe costs nothing
const cache = new Map<string, TravelTimes>();

const waypoint = (p: LatLng) => ({
  location: { latLng: { latitude: p.latitude, longitude: p.longitude } },
});

async function minutesFor(mode: Mode, from: LatLng, to: LatLng): Promise<number | null> {
  if (!KEY) throw new Error('Missing EXPO_PUBLIC_GOOGLE_PLACES_API_KEY');
  const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'routes.duration',
    },
    body: JSON.stringify({
      origin: waypoint(from),
      destination: waypoint(to),
      travelMode: mode,
    }),
  });
  if (!res.ok) throw new Error(`Routes API ${mode} error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { routes?: { duration?: string }[] };
  // Google returns durations like "1234s"
  const seconds = parseInt(data.routes?.[0]?.duration ?? '', 10);
  return Number.isFinite(seconds) ? Math.max(1, Math.round(seconds / 60)) : null;
}

export async function fetchTravelTimes(from: LatLng, to: LatLng): Promise<TravelTimes> {
  const key = [from.latitude, from.longitude, to.latitude, to.longitude]
    .map((n) => n.toFixed(4))
    .join(',');
  const cached = cache.get(key);
  if (cached) return cached;

  const modes: Mode[] = ['DRIVE', 'TRANSIT', 'WALK'];
  const settled = await Promise.allSettled(modes.map((m) => minutesFor(m, from, to)));

  if (settled.every((s) => s.status === 'rejected')) {
    throw (settled[0] as PromiseRejectedResult).reason;
  }
  const pick = (i: number): number | null => {
    const s = settled[i];
    return s.status === 'fulfilled' ? s.value : null;
  };
  const times: TravelTimes = { drive: pick(0), transit: pick(1), walk: pick(2) };
  cache.set(key, times);
  return times;
}