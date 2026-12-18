import { describe, expect, it } from 'vitest';
import {
  calculateMeasurementQuantity,
  normalizeMeasurementInput,
  sumMeasurementsQuantity,
} from './measurementRules';

describe('measurementRules domain logic', () => {
  it('computes volume when length, width, and height are provided', () => {
    const input = normalizeMeasurementInput({
      projectId: 'proj-1',
      boqItemId: 'boq-1',
      measuredAt: '2026-12-17',
      timesing: '2',
      length: '10',
      width: '0.6',
      height: '1.2',
      createdBy: 'local-user',
    });

    expect(calculateMeasurementQuantity(input)).toBe('14.4000');
  });

  it('ignores null axes instead of multiplying by zero', () => {
    const area = normalizeMeasurementInput({
      projectId: 'proj-1',
      boqItemId: 'boq-2',
      measuredAt: '2026-12-17',
      timesing: '1',
      length: '5.5',
      width: '4',
      height: null,
      createdBy: 'local-user',
    });

    expect(calculateMeasurementQuantity(area)).toBe('22.0000');
  });

  it('negates deductions and sums net quantity cleanly', () => {
    const add = {
      timesing: '1.0000',
      length: '10.0000',
      width: '3.0000',
      height: null,
      isDeduction: false,
    };
    const deductOpening = {
      timesing: '2.0000',
      length: '1.2000',
      width: '2.1000',
      height: null,
      isDeduction: true,
    };

    expect(calculateMeasurementQuantity(deductOpening)).toBe('-5.0400');
    expect(sumMeasurementsQuantity([add, deductOpening])).toBe('24.9600');
  });
});