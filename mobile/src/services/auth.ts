import { supabase } from '../lib/supabase';

export type AuthResult = { error: string | null };

function friendlyMessage(error: { code?: string }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return "That email and password don't match. Please try again.";
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with that email already exists. Try signing in.';
    case 'weak_password':
      return 'That password is too weak. Please choose a stronger one.';
    case 'same_password':
      return 'Choose a password different from your current one.';
    case 'email_address_invalid':
      return 'Please enter a valid email address.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a few minutes and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { display_name: name.trim() } },
  });
  if (error) return { error: friendlyMessage(error) };
  return { error: null };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { error: friendlyMessage(error) };
  return { error: null };
}

// Checks the current password by signing in again, then sets the new one
export async function changePassword(
  email: string,
  currentPassword: string,
  newPassword: string,
): Promise<AuthResult> {
  const check = await supabase.auth.signInWithPassword({ email, password: currentPassword });
  if (check.error) {
    return {
      error:
        check.error.code === 'invalid_credentials'
          ? 'Your current password is incorrect.'
          : friendlyMessage(check.error),
    };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: friendlyMessage(error) };
  return { error: null };
}

export async function signOut() {
  await supabase.auth.signOut();
}