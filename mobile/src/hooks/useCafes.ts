import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { fetchCafes, fetchVisitedCafeIds, markVisited, unmarkVisited } from '../services/cafes';
import { Cafe } from '../types/cafe';

export function useCafes() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [allCafes, visitedIds] = await Promise.all([fetchCafes(), fetchVisitedCafeIds()]);
        if (cancelled) return;
        setCafes(allCafes);
        setVisited(new Set(visitedIds));
        } catch {
        if (!cancelled) setError("Couldn't load cafes. Check your connection and try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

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

  return { cafes, visited, loading, error, toggleVisited };
}