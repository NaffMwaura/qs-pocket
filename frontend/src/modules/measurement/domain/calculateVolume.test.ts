import { describe, expect, it } from 'vitest';
import { calculateMeasurementQuantity } from './calculateVolume';

describe('calculateMeasurementQuantity', () => {
  it('computes volume for a standard slab dimension', () => {
    const quantity = calculateMeasurementQuantity({
      timesing: '1',
      length: '20',
      width: '10',
      height: '0.15',
      isDeduction: false,
    });

    expect(quantity.toString()).toBe('30');
  });

  it('computes a linear run when width and height are omitted', () => {
    const quantity = calculateMeasurementQuantity({
      timesing: '2',
      length: '12.5',
      width: '',
      height: '',
      isDeduction: false,
    });

    expect(quantity.toString()).toBe('25');
  });

  it('returns a negative value when marked as a deduction', () => {
    const quantity = calculateMeasurementQuantity({
      timesing: '3',
      length: '1.2',
      width: '1.5',
      height: '',
      isDeduction: true,
    });

    expect(quantity.toString()).toBe('-5.4');
  });
});