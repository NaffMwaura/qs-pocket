import { describe, expect, it } from 'vitest';
import { getBoqLineTotalCents, normalizeBoqItemInput, sumBoqTotalCents } from './boqRules';

describe('boqRules domain logic', () => {
  it('normalizes BOQ fields, formats quantity to 4 decimals, and defaults itemType', () => {
    const item = normalizeBoqItemInput({
      projectId: 'proj-1',
      code: 'B.10',
      description: ' Mass concrete (1:3:6) in blinding ',
      unit: 'm³',
      quantity: '18.5',
      rateKes: '14500',
      createdBy: 'local-user',
    });

    expect(item.itemType).toBe('measured');
    expect(item.parentId).toBeNull();
    expect(item.quantity).toBe('18.5000');
    expect(item.rateCents).toBe(1450000);
    expect(getBoqLineTotalCents(item)).toBe(26825000); // 18.5 * 14,500 KES
  });

  it('rejects negative quantities or blank descriptions', () => {
    expect(() =>
      normalizeBoqItemInput({
        projectId: 'proj-1',
        code: 'B.20',
        description: 'Excavation',
        unit: 'm³',
        quantity: '-4',
        rateKes: '650',
        createdBy: 'local-user',
      })
    ).toThrow();

    expect(() =>
      normalizeBoqItemInput({
        projectId: 'proj-1',
        code: 'B.20',
        description: '   ',
        unit: 'm³',
        quantity: '4',
        rateKes: '650',
        createdBy: 'local-user',
      })
    ).toThrow();
  });

  it('sums BOQ totals accurately across items', () => {
    const items = [
      { quantity: '18.5000', rateCents: 1450000 },
      { quantity: '2.0000', rateCents: 6250025 },
    ];
    expect(sumBoqTotalCents(items)).toBe(39325050);
  });
});