import { validateEmail, validateName, validatePassword } from './validation';
import {describe, expect, it} from '@jest/globals';

describe('validatePassword', () => {
  it('accepts a strong password', () => {
    expect(validatePassword('Gator#2026')).toBeNull();
  });
  it('rejects short passwords', () => {
    expect(validatePassword('Ab1!')).not.toBeNull();
  });
  it('requires a special character', () => {
    expect(validatePassword('Gator2026')).not.toBeNull();
  });
});

describe('validateName', () => {
  it('rejects empty names', () => {
    expect(validateName('   ')).not.toBeNull();
  });
  it('rejects names over 50 characters', () => {
    expect(validateName('a'.repeat(51))).not.toBeNull();
  });
});

describe('validateEmail', () => {
  it('accepts a normal email', () => {
    expect(validateEmail('me@example.com')).toBeNull();
  });
  it('rejects text without an @', () => {
    expect(validateEmail('abc')).not.toBeNull();
  });
  it('rejects an empty email', () => {
    expect(validateEmail('')).not.toBeNull();
  });
});