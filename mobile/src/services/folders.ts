import { supabase } from '../lib/supabase';

export type Folder = { id: string; name: string };

// Row Level Security returns only your own folders
export async function fetchFolders(): Promise<Folder[]> {
  const { data, error } = await supabase
    .from('folders')
    .select('id, name')
    .order('created_at');
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, name: row.name }));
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

// Which of your folders already contain this cafe
export async function fetchFolderIdsForCafe(cafeId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('folder_cafes')
    .select('folder_id')
    .eq('cafe_id', cafeId);
  if (error) throw error;
  return (data ?? []).map((row) => row.folder_id);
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