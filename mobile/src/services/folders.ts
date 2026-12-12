import { supabase } from '../lib/supabase';
import { Cafe } from '../types/cafe';

export type Folder = { id: string; name: string };
export type FolderSummary = Folder & { cafeCount: number };

// Row Level Security returns only your own folders
export async function fetchFolders(): Promise<Folder[]> {
  const { data, error } = await supabase
    .from('folders')
    .select('id, name')
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, name: row.name }));
}

export async function fetchFoldersWithCounts(): Promise<FolderSummary[]> {
  const { data, error } = await supabase
    .from('folders')
    .select('id, name, folder_cafes(count)')
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    cafeCount: row.folder_cafes?.[0]?.count ?? 0,
  }));
}

export async function createFolder(userId: string, name: string): Promise<Folder> {
  const { data, error } = await supabase
    .from('folders')
    .insert({ user_id: userId, name })
    .select('id, name')
    .single();
  if (error) throw error;
  return { id: data.id, name: data.name };
}

export async function renameFolder(id: string, name: string) {
  const { error } = await supabase.from('folders').update({ name }).eq('id', id);
  if (error) throw error;
}

// Which of your folders already contain this cafe
export async function fetchFolderIdsForCafe(cafeId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('folder_cafes')
    .select('folder_id')
    .eq('cafe_id', cafeId);
  if (error) throw error;
  return (data ?? []).map((row) => row.folder_id);
}

// The cafes inside one folder, oldest saved first
export async function fetchFolderCafes(folderId: string): Promise<Cafe[]> {
  const { data, error } = await supabase
    .from('folder_cafes')
    .select('added_at, cafes(id, google_place_id, name, latitude, longitude)')
    .eq('folder_id', folderId)
    .order('added_at');
  if (error) throw error;

  const cafes: Cafe[] = [];
  for (const row of data ?? []) {
    const c = Array.isArray(row.cafes) ? row.cafes[0] : row.cafes;
    if (c) {
      cafes.push({
        id: c.id,
        googlePlaceId: c.google_place_id,
        name: c.name,
        latitude: c.latitude,
        longitude: c.longitude,
      });
    }
  }
  return cafes;
}

export async function addCafeToFolder(userId: string, folderId: string, cafeId: string) {
  const { error } = await supabase
    .from('folder_cafes')
    .insert({ folder_id: folderId, cafe_id: cafeId, user_id: userId });
  if (error && error.code !== '23505') throw error; // 23505 = already in this folder
}

export async function removeCafeFromFolder(folderId: string, cafeId: string) {
  const { error } = await supabase
    .from('folder_cafes')
    .delete()
    .eq('folder_id', folderId)
    .eq('cafe_id', cafeId);
  if (error) throw error;
}