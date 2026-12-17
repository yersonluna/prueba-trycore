import { activitySchema, parseAmount } from './validation';

describe('activity validation', () => {
  const validActivity = {
    name: 'Diseño',
    budgetAtCompletion: '1.000,50',
    plannedPercentage: '0',
    completedPercentage: '100',
    actualCost: '0',
  };

  it('accepts zero amounts and percentage boundaries', () => {
    expect(activitySchema.safeParse(validActivity).success).toBe(true);
  });

  it('rejects negative amounts and percentages outside 0–100', () => {
    expect(
      activitySchema.safeParse({ ...validActivity, actualCost: '-1' }).success,
    ).toBe(false);
    expect(
      activitySchema.safeParse({ ...validActivity, completedPercentage: '101' })
        .success,
    ).toBe(false);
    expect(
      activitySchema.safeParse({ ...validActivity, plannedPercentage: '-0.1' })
        .success,
    ).toBe(false);
  });

  it('parses Colombian decimal and thousands separators', () => {
    expect(parseAmount('1.234,56')).toBe(1234.56);
    expect(parseAmount('10.5')).toBe(10.5);
  });
});
