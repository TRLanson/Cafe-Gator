import { useEffect, useState } from 'react';
import { fetchPlaceDetails } from '../services/places';
import { PlaceDetails } from '../types/place';

type State = { details: PlaceDetails | null; loading: boolean; error: boolean };

export function usePlaceDetails(placeId: string): State {
  const [state, setState] = useState<State>({ details: null, loading: true, error: false });

  useEffect(() => {
    let cancelled = false;
    fetchPlaceDetails(placeId)
      .then((details) => {
        if (!cancelled) setState({ details, loading: false, error: false });
      })
      .catch((e) => {
        if (__DEV__) console.warn('Place details failed:', e);
        if (!cancelled) setState({ details: null, loading: false, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [placeId]);

  return state;
}