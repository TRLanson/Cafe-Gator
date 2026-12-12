import { describe, expect, it } from '@jest/globals';
import { checkPasswordChange } from './passwordChange';

describe('checkPasswordChange', () => {
  it('allows saving when the new password is valid and typed twice', () => {
    const r = checkPasswordChange('OldPass#1', 'NewPass#2', 'NewPass#2');
    expect(r.canSave).toBe(true);
    expect(r.next).toBeNull();
    expect(r.repeat).toBeNull();
  });
  it('blocks saving and explains when the two new passwords differ', () => {
    const r = checkPasswordChange('OldPass#1', 'NewPass#2', 'NewPass#3');
    expect(r.canSave).toBe(false);
    expect(r.repeat).toBe("Passwords don't match");
  });
  it('blocks a weak new password', () => {
    const r = checkPasswordChange('OldPass#1', 'abc', 'abc');
    expect(r.canSave).toBe(false);
    expect(r.next).not.toBeNull();
  });
  it('blocks reusing the current password', () => {
    const r = checkPasswordChange('Same#Pass1', 'Same#Pass1', 'Same#Pass1');
    expect(r.canSave).toBe(false);
    expect(r.next).not.toBeNull();
  });
  it('blocks saving when the current password is empty', () => {
    expect(checkPasswordChange('', 'NewPass#2', 'NewPass#2').canSave).toBe(false);
  });
  it('shows no mismatch message before the second box is used', () => {
    const r = checkPasswordChange('OldPass#1', 'NewPass#2', '');
    expect(r.canSave).toBe(false);
    expect(r.repeat).toBeNull();
  });
});