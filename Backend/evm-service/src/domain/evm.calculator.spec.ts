import { EvmCalculator } from './evm.calculator';

describe('EvmCalculator', () => {
  const calculator = new EvmCalculator();

  it('calculates the reference activities and project consolidation', () => {
    const activityA = calculator.calculateActivity({
      activityId: 'a',
      name: 'A',
      bac: 1000,
      plannedPercentage: 50,
      completedPercentage: 40,
      ac: 500,
    });
    expect(activityA).toMatchObject({ pv: 500, ev: 400, cv: -100, sv: -100, cpi: 0.8, spi: 0.8, eac: 1250, vac: -250 });

    const consolidated = calculator.calculateConsolidated([
      { activityId: 'a', name: 'A', bac: 1000, plannedPercentage: 50, completedPercentage: 40, ac: 500 },
      { activityId: 'b', name: 'B', bac: 2000, plannedPercentage: 30, completedPercentage: 50, ac: 800 },
    ]);
    expect(consolidated).toMatchObject({ bac: 3000, pv: 1100, ev: 1400, ac: 1300, cv: 100, sv: 300, cpi: 1.0769, spi: 1.2727, eac: 2785.71, vac: 214.29 });
  });

  it('returns no data for an empty project', () => {
    expect(calculator.calculateConsolidated([])).toMatchObject({ bac: 0, pv: 0, ev: 0, ac: 0, cpi: null, spi: null, eac: null });
  });

  it('handles AC zero, EV zero and zero PV', () => {
    expect(calculator.calculateActivity({
      activityId: 'a', name: 'A', bac: 1000, plannedPercentage: 50, completedPercentage: 40, ac: 0,
    })).toMatchObject({ cpi: null, eac: null, vac: null, cpiInterpretation: { category: 'NO_COST_RECORDED' } });

    expect(calculator.calculateActivity({
      activityId: 'b', name: 'B', bac: 1000, plannedPercentage: 50, completedPercentage: 0, ac: 500,
    })).toMatchObject({ cpi: 0, eac: null, vac: null });

    expect(calculator.calculateActivity({
      activityId: 'c', name: 'C', bac: 1000, plannedPercentage: 0, completedPercentage: 40, ac: 500,
    })).toMatchObject({ spi: null, spiInterpretation: { category: 'NO_PLANNED_VALUE' } });
  });
});
