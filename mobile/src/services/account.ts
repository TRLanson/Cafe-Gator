import { supabase } from '../lib/supabase';

const BUCKET = 'review-photos';

// Removes your uploaded photos, then your account. Cascading rules in the database
// delete your reviews, visits, folders and drinks along with it.
export async function deleteMyAccount(userId: string): Promise<void> {
  const { data: files, error: listError } = await supabase.storage
    .from(BUCKET)
    .list(userId, { limit: 1000 });
  if (listError) throw listError;

  if (files && files.length > 0) {
    const { error: removeError } = await supabase.storage
      .from(BUCKET)
      .remove(files.map((f) => `${userId}/${f.name}`));
    if (removeError) throw removeError;
  }

  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;

  // Clear the saved login from this phone
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
}