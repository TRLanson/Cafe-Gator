import { describe, expect, it } from '@jest/globals';
import { boundsAround, distanceKm, formatDistance } from './geo';

describe('distanceKm', () => {
  it('is zero for the same point', () => {
    const p = { latitude: 43.65, longitude: -79.38 };
    expect(distanceKm(p, p)).toBeCloseTo(0, 5);
  });
  it('is about 92 km from Toronto to Kitchener', () => {
    const d = distanceKm(
      { latitude: 43.6532, longitude: -79.3832 },
      { latitude: 43.4516, longitude: -80.4925 },
    );
    expect(d).toBeGreaterThan(88);
    expect(d).toBeLessThan(96);
  });
});

describe('formatDistance', () => {
  it('uses metres under a kilometre', () => {
    expect(formatDistance(0.43)).toBe('430 m');
  });
  it('uses kilometres otherwise', () => {
    expect(formatDistance(3.44)).toBe('3.4 km');
  });
});

describe('boundsAround', () => {
  it('makes a box about 10 km tall for a 5 km radius', () => {
    const b = boundsAround({ latitude: 43.65, longitude: -79.38 }, 5);
    expect(b.north - b.south).toBeCloseTo(0.09, 2);
  });
});