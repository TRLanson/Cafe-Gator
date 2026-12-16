import { describe, expect, it } from '@jest/globals';
import {
  findStampIndex,
  formatStampDate,
  spreadCount,
  spreadOfStamp,
  stampLook,
  stampsOnSpread,
} from './passport';

describe('paging', () => {
  it('always has at least one spread', () => {
    expect(spreadCount(0)).toBe(1);
    expect(spreadCount(1)).toBe(1);
    expect(spreadCount(4)).toBe(1);
    expect(spreadCount(5)).toBe(2);
  });
  it('finds the spread a stamp is on', () => {
    expect(spreadOfStamp(0)).toBe(0);
    expect(spreadOfStamp(3)).toBe(0);
    expect(spreadOfStamp(4)).toBe(1);
  });
  it('splits a spread into a left and a right page', () => {
    const stamps = ['a', 'b', 'c', 'd', 'e'];
    expect(stampsOnSpread(stamps, 0)).toEqual({ left: ['a', 'b'], right: ['c', 'd'] });
    expect(stampsOnSpread(stamps, 1)).toEqual({ left: ['e'], right: [] });
  });
});

describe('findStampIndex', () => {
  const stamps = [{ name: 'Rustic Bean' }, { name: 'Matcha House' }];
  it('matches part of a name, ignoring capitals and spaces around it', () => {
    expect(findStampIndex(stamps, 'matcha')).toBe(1);
    expect(findStampIndex(stamps, '  BEAN ')).toBe(0);
  });
  it('returns -1 when nothing matches or the search is blank', () => {
    expect(findStampIndex(stamps, 'zzz')).toBe(-1);
    expect(findStampIndex(stamps, '   ')).toBe(-1);
  });
});

describe('formatStampDate', () => {
  it('formats like a passport stamp', () => {
    expect(formatStampDate(new Date(2026, 11, 5, 12).toISOString())).toBe('05 DEC 2026');
  });
  it('returns empty text for a bad date', () => {
    expect(formatStampDate('not a date')).toBe('');
  });
});

describe('stampLook', () => {
  it('gives the same cafe the same look every time', () => {
    expect(stampLook('abc-123')).toEqual(stampLook('abc-123'));
  });
  it('varies across cafes and keeps the tilt small', () => {
    const looks = Array.from({ length: 60 }, (_, i) => stampLook(`cafe-${i}`));
    expect(new Set(looks.map((l) => l.shape)).size).toBe(2);
    expect(new Set(looks.map((l) => l.ink)).size).toBe(3);
    expect(looks.every((l) => l.tilt >= -8 && l.tilt <= 8)).toBe(true);
  });
});