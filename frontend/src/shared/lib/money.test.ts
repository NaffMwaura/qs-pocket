import { describe, expect, it } from 'vitest';
import { calculateLineTotalCents, centsToMajor, formatCents, majorToCents } from './money';

describe('money helpers', () => {
  it('converts KES amounts to integer cents and back cleanly', () => {
    const cents = majorToCents('1250.75');
    expect(cents).toBe(125075);
    expect(centsToMajor(cents).toString()).toBe('1250.75');
  });

  it('formats KES amounts with thousands separators and two decimals', () => {
    expect(formatCents(12507500)).toBe('KES 125,075.00');
  });

  it('calculates line total cents from quantity and rateCents without float drift', () => {
    expect(calculateLineTotalCents('12.5', 240000)).toBe(3000000);
  });
});