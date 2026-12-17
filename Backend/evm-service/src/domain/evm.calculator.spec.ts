import { EvmCalculator } from './evm.calculator';
import {
  EVM_INTERPRETATION_CATEGORY,
  EVM_PROJECT_STATUS,
  EvmActivityInput,
} from './evm.types';

describe('EvmCalculator', () => {
  const calculator = new EvmCalculator();
  const baseActivity: EvmActivityInput = {
    activityId: 'activity-001',
    name: 'Diseño',
    bac: 1000,
    plannedPercentage: 50,
    completedPercentage: 40,
    ac: 500,
  };
  const createActivity = (
    overrides: Partial<EvmActivityInput> = {},
  ): EvmActivityInput => ({
    ...baseActivity,
    ...overrides,
  });

  it('calculates cost and schedule indicators for one activity', () => {
    const result = calculator.calculateActivity(baseActivity);

    expect(result).toMatchObject({
      bac: 1000,
      pv: 500,
      ev: 400,
      ac: 500,
      cv: -100,
      sv: -100,
      cpi: 0.8,
      spi: 0.8,
      eac: 1250,
      vac: -250,
      cpiInterpretation: { category: EVM_INTERPRETATION_CATEGORY.OVER_BUDGET },
      spiInterpretation: { category: EVM_INTERPRETATION_CATEGORY.BEHIND },
    });
  });

  it('consolidates planned value, earned value, and actual cost across activities', () => {
    const result = calculator.calculateConsolidated([
      createActivity(),
      createActivity({
        activityId: 'activity-002',
        name: 'Construcción',
        bac: 2000,
        plannedPercentage: 30,
        completedPercentage: 50,
        ac: 800,
      }),
    ]);

    expect(result).toMatchObject({
      bac: 3000,
      pv: 1100,
      ev: 1400,
      ac: 1300,
      cv: 100,
      sv: 300,
      cpi: 1.0769,
      spi: 1.2727,
      eac: 2785.71,
      vac: 214.29,
    });
  });

  it('returns zero values and no-data indicators for an empty project', () => {
    const result = calculator.calculateConsolidated([]);

    expect(result).toMatchObject({
      bac: 0,
      pv: 0,
      ev: 0,
      ac: 0,
      cv: 0,
      sv: 0,
      cpi: null,
      spi: null,
      eac: null,
      vac: null,
      cpiInterpretation: {
        category: EVM_INTERPRETATION_CATEGORY.NO_COST_RECORDED,
      },
      spiInterpretation: {
        category: EVM_INTERPRETATION_CATEGORY.NO_PLANNED_VALUE,
      },
    });
    expect(calculator.calculateProjectStatus(result, 0)).toBe(
      EVM_PROJECT_STATUS.NO_DATA,
    );
  });

  it('returns a null CPI and forecast when actual cost is zero', () => {
    const result = calculator.calculateActivity(createActivity({ ac: 0 }));

    expect(result).toMatchObject({
      ev: 400,
      ac: 0,
      cpi: null,
      eac: null,
      vac: null,
      cpiInterpretation: {
        category: EVM_INTERPRETATION_CATEGORY.NO_COST_RECORDED,
      },
    });
  });

  it('returns zero earned value when actual progress is zero', () => {
    const result = calculator.calculateActivity(
      createActivity({ completedPercentage: 0 }),
    );

    expect(result).toMatchObject({
      pv: 500,
      ev: 0,
      cv: -500,
      sv: -500,
      cpi: 0,
      spi: 0,
      eac: null,
      vac: null,
      cpiInterpretation: { category: EVM_INTERPRETATION_CATEGORY.OVER_BUDGET },
      spiInterpretation: { category: EVM_INTERPRETATION_CATEGORY.BEHIND },
    });
  });

  it('avoids division by zero when all activities have zero budget', () => {
    const result = calculator.calculateConsolidated([
      createActivity({ bac: 0, ac: 100 }),
    ]);

    expect(result).toMatchObject({
      bac: 0,
      pv: 0,
      ev: 0,
      ac: 100,
      cpi: 0,
      spi: null,
      eac: null,
      vac: null,
    });
  });

  it.each([
    {
      label: 'healthy indicators',
      activity: createActivity({
        plannedPercentage: 40,
        completedPercentage: 50,
        ac: 400,
      }),
      expected: EVM_PROJECT_STATUS.HEALTHY,
    },
    {
      label: 'indicators below target',
      activity: createActivity(),
      expected: EVM_PROJECT_STATUS.AT_RISK,
    },
    {
      label: 'a missing index',
      activity: createActivity({ ac: 0 }),
      expected: EVM_PROJECT_STATUS.AT_RISK,
    },
    {
      label: 'zero budget',
      activity: createActivity({ bac: 0 }),
      expected: EVM_PROJECT_STATUS.NO_DATA,
    },
  ])('classifies a project with $label', ({ activity, expected }) => {
    const result = calculator.calculateConsolidated([activity]);

    expect(calculator.calculateProjectStatus(result, 1)).toBe(expected);
  });

  it.each([
    {
      label: 'under budget',
      ac: 400,
      completedPercentage: 50,
      expected: EVM_INTERPRETATION_CATEGORY.UNDER_BUDGET,
    },
    {
      label: 'on budget',
      ac: 500,
      completedPercentage: 50,
      expected: EVM_INTERPRETATION_CATEGORY.ON_BUDGET,
    },
    {
      label: 'over budget',
      ac: 600,
      completedPercentage: 50,
      expected: EVM_INTERPRETATION_CATEGORY.OVER_BUDGET,
    },
  ])(
    'interprets CPI when the project is $label',
    ({ ac, completedPercentage, expected }) => {
      const result = calculator.calculateActivity(
        createActivity({ ac, completedPercentage }),
      );

      expect(result.cpiInterpretation.category).toBe(expected);
    },
  );

  it.each([
    {
      label: 'ahead of schedule',
      completedPercentage: 60,
      expected: EVM_INTERPRETATION_CATEGORY.AHEAD,
    },
    {
      label: 'on schedule',
      completedPercentage: 50,
      expected: EVM_INTERPRETATION_CATEGORY.ON_SCHEDULE,
    },
    {
      label: 'behind schedule',
      completedPercentage: 40,
      expected: EVM_INTERPRETATION_CATEGORY.BEHIND,
    },
  ])(
    'interprets SPI when the project is $label',
    ({ completedPercentage, expected }) => {
      const result = calculator.calculateActivity(
        createActivity({ completedPercentage, ac: 500 }),
      );

      expect(result.spiInterpretation.category).toBe(expected);
    },
  );

  it('rounds money to cents and performance indexes to four decimal places', () => {
    const result = calculator.calculateActivity(
      createActivity({
        bac: 100,
        plannedPercentage: 33.333,
        completedPercentage: 66.667,
        ac: 60,
      }),
    );

    expect(result).toMatchObject({ pv: 33.33, ev: 66.67, cpi: 1.1111, spi: 2 });
  });
});
