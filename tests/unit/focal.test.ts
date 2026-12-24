import { describe, it, expect } from 'vitest';
import { focalPosition } from '../../src/lib/focal';

describe('Focal plane geometry', () => {
  it('keeps the chosen print level and centred', () => {
    const pose = focalPosition(0);
    expect([pose.x, pose.y, pose.z, pose.angle, pose.twist].every((n) => n === 0)).toBe(true);
  });

  it('mirrors depth and rotation while dragging in either direction', () => {
    let previous = focalPosition(0);
    for (let n = 0.125; n <= 6; n += 0.125) {
      const right = focalPosition(n);
      const left = focalPosition(-n);
      expect(left).toEqual({ ...right, x: -right.x, angle: -right.angle, twist: -right.twist });
      expect(right.x).toBeGreaterThan(previous.x);
      expect(right.z).toBeLessThan(previous.z);
      expect(right.angle).toBeLessThan(45);
      previous = right;
    }
  });
});
