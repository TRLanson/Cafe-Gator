import { useCallback, useEffect, useRef, useState } from 'react';
import type { Region } from 'react-native-maps';
import { useAuth } from '../providers/AuthProvider';
import {
  Bounds,
  fetchCafesInBounds,
  fetchVisitedCafeIds,
  markVisited,
  unmarkVisited,
} from '../services/cafes';
import { Cafe } from '../types/cafe';

const PIN_LIMIT = 250; // most pins drawn at once
const MAX_DELTA = 1.0; // about 110 km. Zoomed out further than this, we ask people to zoom in

function boundsFor(region: Region): Bounds {
  const padLat = region.latitudeDelta * 0.6;
  const padLng = region.longitudeDelta * 0.6;
  return {
    south: region.latitude - padLat,
    north: region.latitude + padLat,
    west: region.longitude - padLng,
    east: region.longitude + padLng,
  };
}

export function useCafes() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [tooFarOut, setTooFarOut] = useState(false);
  const [hitLimit, setHitLimit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  // Your visited cafes (small list, loaded once)
  useEffect(() => {
    let cancelled = false;
    fetchVisitedCafeIds()
      .then((ids) => {
        if (!cancelled) setVisited(new Set(ids));
      })
      .catch((e) => {
        if (__DEV__) console.warn('Visits load failed:', e);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Called whenever the map stops moving
  const loadRegion = useCallback(async (region: Region) => {
    const id = ++requestId.current;
    if (region.latitudeDelta > MAX_DELTA || region.longitudeDelta > MAX_DELTA) {
      setTooFarOut(true);
      setHitLimit(false);
      setCafes([]);
      return;
    }
    setTooFarOut(false);
    setLoading(true);
    setError(null);
    try {
      const found = await fetchCafesInBounds(boundsFor(region), PIN_LIMIT);
      if (id !== requestId.current) return; // a newer request replaced this one
      setCafes(found);
      setHitLimit(found.length >= PIN_LIMIT);
    } catch (e) {
      if (__DEV__) console.warn('Cafe load failed:', e);
      if (id === requestId.current) {
        setError("Couldn't load cafes. Check your connection and try again.");
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  const toggleVisited = useCallback(
    async (cafeId: string) => {
      if (!userId) return;
      const wasVisited = visited.has(cafeId);

      const update = (add: boolean) =>
        setVisited((prev) => {
          const next = new Set(prev);
          if (add) next.add(cafeId);
          else next.delete(cafeId);
          return next;
        });

      update(!wasVisited); // update the pin instantly
      try {
        if (wasVisited) await unmarkVisited(userId, cafeId);
        else await markVisited(userId, cafeId);
      } catch {
        update(wasVisited); // the save failed, so put it back
      }
    },
    [userId, visited],
  );

  return { cafes, visited, loading, tooFarOut, hitLimit, error, loadRegion, toggleVisited };
}