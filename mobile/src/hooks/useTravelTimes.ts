import { useEffect, useState } from 'react';
import { fetchTravelTimes } from '../services/routes';
import { Cafe } from '../types/cafe';
import { Origin, TravelTimes } from '../types/search';

export function useTravelTimes(origin: Origin, cafe: Cafe) {
  const { latitude: oLat, longitude: oLng } = origin;
  const { latitude: cLat, longitude: cLng } = cafe;
  const key = `${oLat},${oLng}>${cLat},${cLng}`;
  const [result, setResult] = useState<{ key: string; times: TravelTimes | null }>({
    key: '',
    times: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetchTravelTimes({ latitude: oLat, longitude: oLng }, { latitude: cLat, longitude: cLng })
      .then((times) => {
        if (!cancelled) setResult({ key, times });
      })
      .catch((e) => {
        if (__DEV__) console.warn('Travel times failed:', e);
        if (!cancelled) setResult({ key, times: null });
      });
    return () => {
      cancelled = true;
    };
  }, [key, oLat, oLng, cLat, cLng]);

  const loading = result.key !== key;
  return {
    times: loading ? null : result.times,
    loading,
    failed: !loading && result.times === null,
  };
}