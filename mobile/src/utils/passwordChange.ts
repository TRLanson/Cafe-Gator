import { validatePassword } from './validation';

export type PasswordChangeCheck = {
  next: string | null; // problem with the new password, if any
  repeat: string | null; // "Passwords don't match" once the second box is used
  canSave: boolean;
};

export function checkPasswordChange(
  current: string,
  next: string,
  repeat: string,
): PasswordChangeCheck {
  const nextError = next.length > 0 ? validatePassword(next) : null;
  const sameAsOld =
    next.length > 0 && next === current ? 'Choose a password different from your current one' : null;
  const repeatError = repeat.length > 0 && repeat !== next ? "Passwords don't match" : null;
  const canSave =
    current.length > 0 && next.length > 0 && !nextError && !sameAsOld && repeat === next;
  return { next: nextError ?? sameAsOld, repeat: repeatError, canSave };
}