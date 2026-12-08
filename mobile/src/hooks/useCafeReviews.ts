import { useEffect, useState } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { fetchCafeStats, fetchMyReview } from '../services/reviews';
import { CafeStats } from '../types/review';

type State = { stats: CafeStats | null; hasMyReview: boolean; loading: boolean };

export function useCafeReviews(cafeId: string, refreshKey: number): State {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [state, setState] = useState<State>({ stats: null, hasMyReview: false, loading: true });

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([fetchCafeStats(cafeId), fetchMyReview(userId, cafeId)])
      .then(([stats, mine]) => {
        if (!cancelled) setState({ stats, hasMyReview: !!mine, loading: false });
      })
      .catch((e) => {
        if (__DEV__) console.warn('Reviews load failed:', e);
        if (!cancelled) setState((s) => ({ ...s, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, [cafeId, userId, refreshKey]);

  return state;
}