import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';

const BUCKET = 'review-photos';

export type PickedPhoto = { uri: string; mimeType: string };

// Opens the phone's photo library. Returns null if the person cancels.
export async function pickPhoto(): Promise<PickedPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, mimeType: asset.mimeType ?? 'image/jpeg' };
}

export function publicUrl(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Uploads into a folder named after the user's id (the storage policy requires this)
export async function uploadPhoto(userId: string, photo: PickedPhoto): Promise<string> {
  const bytes = await fetch(photo.uri).then((res) => res.arrayBuffer());
  const ext = (photo.mimeType.split('/')[1] ?? 'jpg').replace('jpeg', 'jpg');
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: photo.mimeType });
  if (error) throw error;
  return path;
}

export async function deleteStoredPhoto(path: string) {
  await supabase.storage.from(BUCKET).remove([path]);
}