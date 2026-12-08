import { supabase } from '../lib/supabase';
import { CafeStats, Review } from '../types/review';

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

export async function fetchMyReview(userId: string, cafeId: string): Promise<Review | null> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', userId)
    .eq('cafe_id', cafeId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    overall: data.overall,
    scores: {
      coffee: data.coffee,
      matcha: data.matcha,
      interior: data.interior,
      food: data.food,
      seating: data.seating,
      value_for_money: data.value_for_money,
    },
    wifi: data.wifi,
    outlets: data.outlets,
    laptopFriendly: data.laptop_friendly,
    tableSize: data.table_size,
    noise: data.noise,
    timeLimit: data.time_limit,
    crowd: data.crowd,
    peakHours: data.peak_hours ?? '',
    vibeTags: data.vibe_tags ?? [],
    comment: data.comment ?? '',
  };
}

export async function saveReview(userId: string, cafeId: string, r: Review) {
  if (r.overall === null) throw new Error('Overall score is required');
  const { error } = await supabase.from('reviews').upsert({
    user_id: userId,
    cafe_id: cafeId,
    overall: r.overall,
    coffee: r.scores.coffee,
    matcha: r.scores.matcha,
    interior: r.scores.interior,
    food: r.scores.food,
    seating: r.scores.seating,
    value_for_money: r.scores.value_for_money,
    wifi: r.wifi,
    outlets: r.outlets,
    laptop_friendly: r.laptopFriendly,
    table_size: r.tableSize,
    noise: r.noise,
    time_limit: r.timeLimit,
    crowd: r.crowd,
    peak_hours: r.peakHours.trim() || null,
    vibe_tags: r.vibeTags,
    comment: r.comment.trim() || null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function fetchCafeStats(cafeId: string): Promise<CafeStats | null> {
  const { data, error } = await supabase
    .from('cafe_stats')
    .select('*')
    .eq('cafe_id', cafeId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    reviewCount: data.review_count,
    overall: num(data.overall),
    scores: {
      coffee: num(data.coffee),
      matcha: num(data.matcha),
      interior: num(data.interior),
      food: num(data.food),
      seating: num(data.seating),
      value_for_money: num(data.value_for_money),
    },
    wifi: data.wifi,
    outlets: data.outlets,
    laptopFriendly: data.laptop_friendly,
    tableSize: data.table_size,
    noise: data.noise,
    timeLimit: data.time_limit,
    crowd: data.crowd,
    peakHours: data.peak_hours,
    topVibes: data.top_vibes ?? [],
  };
}