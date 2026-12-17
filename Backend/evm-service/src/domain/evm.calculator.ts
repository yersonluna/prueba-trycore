import Decimal from 'decimal.js';

import { EvmActivityInput, EvmInterpretation, EvmValues } from './evm.types';

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export class EvmCalculator {
  private readonly hundred = new Decimal(100);

  calculateActivity(input: EvmActivityInput): EvmValues {
    const bac = new Decimal(input.bac);
    const planned = new Decimal(input.plannedPercentage);
    const completed = new Decimal(input.completedPercentage);
    const ac = new Decimal(input.ac);

    return this.calculateValues(bac, planned, completed, ac);
  }

  calculateConsolidated(activities: EvmActivityInput[]): EvmValues {
    if (activities.length === 0) {
      return this.calculateValues(new Decimal(0), new Decimal(0), new Decimal(0), new Decimal(0));
    }

    const totals = activities.reduce(
      (sum, activity) => {
        const bac = new Decimal(activity.bac);
        sum.bac = sum.bac.plus(bac);
        sum.pv = sum.pv.plus(bac.times(new Decimal(activity.plannedPercentage)).div(this.hundred));
        sum.ev = sum.ev.plus(bac.times(new Decimal(activity.completedPercentage)).div(this.hundred));
        sum.ac = sum.ac.plus(new Decimal(activity.ac));
        return sum;
      },
      { bac: new Decimal(0), pv: new Decimal(0), ev: new Decimal(0), ac: new Decimal(0) },
    );

    return this.calculateValues(totals.bac, totals.pv.div(totals.bac).times(this.hundred), totals.ev.div(totals.bac).times(this.hundred), totals.ac);
  }

  private calculateValues(bac: Decimal, planned: Decimal, completed: Decimal, ac: Decimal): EvmValues {
    const pv = this.valueEqualsZero(bac) ? new Decimal(0) : this.roundMoney(planned.div(this.hundred).times(bac), false);
    const ev = this.valueEqualsZero(bac) ? new Decimal(0) : this.roundMoney(completed.div(this.hundred).times(bac), false);

    const cv = ev.minus(ac);
    const sv = ev.minus(pv);
    const cpi = ac.isZero() ? null : ev.div(ac);
    const spi = pv.isZero() ? null : ev.div(pv);

    const cpiInterpretation = ac.isZero()
      ? { category: 'NO_COST_RECORDED', text: 'Sin costo registrado' }
      : this.interpretCpi(cpi);

    const spiInterpretation = pv.isZero()
      ? { category: 'NO_PLANNED_VALUE', text: 'Sin valor planificado' }
      : this.interpretSpi(spi);

    let eac: Decimal | null = null;
    if (cpi && cpi.gt(0)) {
      eac = bac.div(cpi);
    }

    const vac = eac ? bac.minus(eac) : null;

    return {
      bac: this.numberMoney(bac),
      pv: this.valueEqualsZero(pv) ? 0 : this.numberMoney(pv),
      ev: this.valueEqualsZero(ev) ? 0 : this.numberMoney(ev),
      ac: ac.isZero() ? 0 : this.numberMoney(ac),
      cv: this.numberMoney(cv),
      sv: this.numberMoney(sv),
      cpi: cpi ? this.roundIndex(cpi) : null,
      spi: spi ? this.roundIndex(spi) : null,
      eac: eac ? this.numberMoney(eac) : null,
      vac: vac ? this.numberMoney(vac) : null,
      cpiInterpretation,
      spiInterpretation,
    };
  }

  private interpretCpi(cpi: Decimal | null): EvmInterpretation {
    if (!cpi) return { category: 'NO_COST_RECORDED', text: 'Sin costo registrado' };
    const value = Number(cpi.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2));
    if (value > 1) return { category: 'UNDER_BUDGET', text: 'Bajo presupuesto: se obtiene más valor del costo incurrido' };
    if (value === 1) return { category: 'ON_BUDGET', text: 'En presupuesto' };
    return { category: 'OVER_BUDGET', text: 'Sobre presupuesto: se gasta más de lo que se avanza' };
  }

  private interpretSpi(spi: Decimal | null): EvmInterpretation {
    if (!spi) return { category: 'NO_PLANNED_VALUE', text: 'Sin valor planificado' };
    const value = Number(spi.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2));
    if (value > 1) return { category: 'AHEAD', text: 'Adelantado respecto al cronograma' };
    if (value === 1) return { category: 'ON_SCHEDULE', text: 'A tiempo' };
    return { category: 'BEHIND', text: 'Atrasado respecto al cronograma' };
  }

  private roundMoney(value: Decimal, roundOutput = true): Decimal {
    return roundOutput ? value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP) : value;
  }

  private roundIndex(value: Decimal): number {
    return Number(value.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4));
  }

  private numberMoney(value: Decimal): number {
    return Number(value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2));
  }

  private valueEqualsZero(value: Decimal): boolean {
    return value.isZero();
  }
}
