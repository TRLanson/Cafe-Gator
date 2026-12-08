import { supabase } from '../lib/supabase';
import { PickedPhoto, deleteStoredPhoto, publicUrl, uploadPhoto } from './photos';

export type CafePhotoItem = { id: string; path: string; url: string };

export type DrinkItem = {
  id: string;
  name: string;
  rating: number | null;
  comment: string | null;
  photoPath: string | null;
  photoUrl: string | null;
};

// ---- Cafe photos (Row Level Security returns only your own) ----

export async function fetchMyCafePhotos(cafeId: string): Promise<CafePhotoItem[]> {
  const { data, error } = await supabase
    .from('cafe_photos')
    .select('id, storage_path')
    .eq('cafe_id', cafeId)
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    path: row.storage_path,
    url: publicUrl(row.storage_path),
  }));
}

export async function addCafePhoto(userId: string, cafeId: string, photo: PickedPhoto) {
  const path = await uploadPhoto(userId, photo);
  const { error } = await supabase
    .from('cafe_photos')
    .insert({ user_id: userId, cafe_id: cafeId, storage_path: path });
  if (error) {
    await deleteStoredPhoto(path).catch(() => {});
    throw error;
  }
}

export async function deleteCafePhoto(id: string, path: string) {
  const { error } = await supabase.from('cafe_photos').delete().eq('id', id);
  if (error) throw error;
  await deleteStoredPhoto(path).catch(() => {});
}

// ---- Drinks ----

export async function fetchMyDrinks(cafeId: string): Promise<DrinkItem[]> {
  const { data, error } = await supabase
    .from('drink_ratings')
    .select('id, drink_name, rating, comment, photo_path')
    .eq('cafe_id', cafeId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.drink_name,
    rating: row.rating,
    comment: row.comment,
    photoPath: row.photo_path,
    photoUrl: row.photo_path ? publicUrl(row.photo_path) : null,
  }));
}

type NewDrink = {
  name: string;
  rating: number | null;
  comment: string;
  photo: PickedPhoto | null;
};

export async function addDrink(userId: string, cafeId: string, drink: NewDrink) {
  const photoPath = drink.photo ? await uploadPhoto(userId, drink.photo) : null;
  const { error } = await supabase.from('drink_ratings').insert({
    user_id: userId,
    cafe_id: cafeId,
    drink_name: drink.name.trim(),
    rating: drink.rating,
    comment: drink.comment.trim() || null,
    photo_path: photoPath,
  });
  if (error) {
    if (photoPath) await deleteStoredPhoto(photoPath).catch(() => {});
    throw error;
  }
}

export async function deleteDrink(id: string, photoPath: string | null) {
  const { error } = await supabase.from('drink_ratings').delete().eq('id', id);
  if (error) throw error;
  if (photoPath) await deleteStoredPhoto(photoPath).catch(() => {});
}