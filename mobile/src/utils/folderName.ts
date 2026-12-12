export const FOLDER_NAME_MAX = 100;
export const DEFAULT_FOLDER_NAME = 'Saved Cafes';

// Counts characters the way the database does: one emoji counts as one
export const charCount = (text: string): number => Array.from(text).length;

// Cuts text to the limit without splitting an emoji in half
export function clampFolderName(text: string): string {
  return Array.from(text).slice(0, FOLDER_NAME_MAX).join('');
}

export function validateFolderName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'Give your folder a name';
  if (charCount(trimmed) > FOLDER_NAME_MAX) return `Max ${FOLDER_NAME_MAX} characters`;
  return null;
}