import Decimal from 'decimal.js';

import {
  EVM_INTERPRETATION_CATEGORY,
  EVM_PROJECT_STATUS,
  EvmActivityInput,
  EvmInterpretation,
  EvmProjectStatus,
  EvmValues,
} from './evm.types';

const EvmDecimal = Decimal.clone({
  precision: 40,
  rounding: Decimal.ROUND_HALF_UP,
});
const PERCENTAGE_BASE = new EvmDecimal(100);
const MONEY_DECIMAL_PLACES = 2;
const INDEX_DECIMAL_PLACES = 4;
const ZERO = new EvmDecimal(0);

export class EvmCalculator {
  calculateActivity(input: EvmActivityInput): EvmValues {
    const bac = new EvmDecimal(input.bac);
    const pv = this.calculateValueAtPercentage(bac, input.plannedPercentage);
    const ev = this.calculateValueAtPercentage(bac, input.completedPercentage);
    const ac = new EvmDecimal(input.ac);

    return this.calculateValues(bac, pv, ev, ac);
  }

  calculateConsolidated(activities: EvmActivityInput[]): EvmValues {
    const totals = activities.reduce(
      (sum, activity) => {
        const bac = new EvmDecimal(activity.bac);
        return {
          bac: sum.bac.plus(bac),
          pv: sum.pv.plus(
            this.calculateValueAtPercentage(bac, activity.plannedPercentage),
          ),
          ev: sum.ev.plus(
            this.calculateValueAtPercentage(bac, activity.completedPercentage),
          ),
          ac: sum.ac.plus(new EvmDecimal(activity.ac)),
        };
      },
      { bac: ZERO, pv: ZERO, ev: ZERO, ac: ZERO },
    );

    return this.calculateValues(totals.bac, totals.pv, totals.ev, totals.ac);
  }

  calculateProjectStatus(
    values: EvmValues,
    activityCount: number,
  ): EvmProjectStatus {
    if (activityCount === 0 || values.bac <= 0) {
      return EVM_PROJECT_STATUS.NO_DATA;
    }

    if (values.cpi === null || values.spi === null) {
      return EVM_PROJECT_STATUS.AT_RISK;
    }

    return values.cpi >= 1 && values.spi >= 1
      ? EVM_PROJECT_STATUS.HEALTHY
      : EVM_PROJECT_STATUS.AT_RISK;
  }

  private calculateValueAtPercentage(
    bac: InstanceType<typeof EvmDecimal>,
    percentage: string | number,
  ) {
    return bac.times(new EvmDecimal(percentage)).div(PERCENTAGE_BASE);
  }

  private calculateValues(
    bac: InstanceType<typeof EvmDecimal>,
    pv: InstanceType<typeof EvmDecimal>,
    ev: InstanceType<typeof EvmDecimal>,
    ac: InstanceType<typeof EvmDecimal>,
  ): EvmValues {
    const cv = ev.minus(ac);
    const sv = ev.minus(pv);
    const cpi = ac.isZero() ? null : ev.div(ac);
    const spi = pv.isZero() ? null : ev.div(pv);
    const eac = cpi !== null && cpi.gt(ZERO) ? bac.div(cpi) : null;
    const vac = eac === null ? null : bac.minus(eac);

    return {
      bac: this.toMoneyNumber(bac),
      pv: this.toMoneyNumber(pv),
      ev: this.toMoneyNumber(ev),
      ac: this.toMoneyNumber(ac),
      cv: this.toMoneyNumber(cv),
      sv: this.toMoneyNumber(sv),
      cpi: cpi === null ? null : this.toIndexNumber(cpi),
      spi: spi === null ? null : this.toIndexNumber(spi),
      eac: eac === null ? null : this.toMoneyNumber(eac),
      vac: vac === null ? null : this.toMoneyNumber(vac),
      cpiInterpretation:
        cpi === null
          ? {
              category: EVM_INTERPRETATION_CATEGORY.NO_COST_RECORDED,
              text: 'Sin costo registrado',
            }
          : this.interpretCpi(cpi),
      spiInterpretation:
        spi === null
          ? {
              category: EVM_INTERPRETATION_CATEGORY.NO_PLANNED_VALUE,
              text: 'Sin valor planificado',
            }
          : this.interpretSpi(spi),
    };
  }

  private interpretCpi(
    cpi: InstanceType<typeof EvmDecimal>,
  ): EvmInterpretation {
    const value = Number(
      cpi.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2),
    );
    if (value > 1) {
      return {
        category: EVM_INTERPRETATION_CATEGORY.UNDER_BUDGET,
        text: 'Bajo presupuesto: se obtiene más valor del costo incurrido',
      };
    }
    if (value === 1) {
      return {
        category: EVM_INTERPRETATION_CATEGORY.ON_BUDGET,
        text: 'En presupuesto',
      };
    }
    return {
      category: EVM_INTERPRETATION_CATEGORY.OVER_BUDGET,
      text: 'Sobre presupuesto: se gasta más de lo que se avanza',
    };
  }

  private interpretSpi(
    spi: InstanceType<typeof EvmDecimal>,
  ): EvmInterpretation {
    const value = Number(
      spi.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2),
    );
    if (value > 1) {
      return {
        category: EVM_INTERPRETATION_CATEGORY.AHEAD,
        text: 'Adelantado respecto al cronograma',
      };
    }
    if (value === 1) {
      return {
        category: EVM_INTERPRETATION_CATEGORY.ON_SCHEDULE,
        text: 'A tiempo',
      };
    }
    return {
      category: EVM_INTERPRETATION_CATEGORY.BEHIND,
      text: 'Atrasado respecto al cronograma',
    };
  }

  private toMoneyNumber(value: InstanceType<typeof EvmDecimal>): number {
    return Number(
      value
        .toDecimalPlaces(MONEY_DECIMAL_PLACES, Decimal.ROUND_HALF_UP)
        .toFixed(MONEY_DECIMAL_PLACES),
    );
  }

  private toIndexNumber(value: InstanceType<typeof EvmDecimal>): number {
    return Number(
      value
        .toDecimalPlaces(INDEX_DECIMAL_PLACES, Decimal.ROUND_HALF_UP)
        .toFixed(INDEX_DECIMAL_PLACES),
    );
  }
}
