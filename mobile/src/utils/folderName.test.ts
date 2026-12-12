import { describe, expect, it } from '@jest/globals';
import {
  FOLDER_NAME_MAX,
  charCount,
  clampFolderName,
  validateFolderName,
} from './folderName';

describe('charCount', () => {
  it('counts letters and spaces', () => {
    expect(charCount('Saved Cafes')).toBe(11);
  });
  it('counts a simple emoji as one character', () => {
    expect(charCount('😀')).toBe(1);
  });
});

describe('clampFolderName', () => {
  it('cuts long text to 100 characters without breaking emojis', () => {
    const clamped = clampFolderName('😀'.repeat(150));
    expect(charCount(clamped)).toBe(FOLDER_NAME_MAX);
    expect(clamped).toBe('😀'.repeat(100));
  });
  it('leaves short text alone', () => {
    expect(clampFolderName('Ramen runs')).toBe('Ramen runs');
  });
});

describe('validateFolderName', () => {
  it('rejects empty and blank names', () => {
    expect(validateFolderName('')).not.toBeNull();
    expect(validateFolderName('    ')).not.toBeNull();
  });
  it('accepts exactly 100 characters', () => {
    expect(validateFolderName('a'.repeat(100))).toBeNull();
    expect(validateFolderName('😀'.repeat(100))).toBeNull();
  });
  it('rejects 101 characters', () => {
    expect(validateFolderName('a'.repeat(101))).not.toBeNull();
  });
});