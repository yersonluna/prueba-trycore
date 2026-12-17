export interface EvmActivityInput {
  activityId: string;
  name: string;
  bac: string | number;
  plannedPercentage: string | number;
  completedPercentage: string | number;
  ac: string | number;
}

export interface EvmInterpretation {
  category: EvmInterpretationCategory;
  text: string;
}

export const EVM_INTERPRETATION_CATEGORY = {
  NO_COST_RECORDED: 'NO_COST_RECORDED',
  UNDER_BUDGET: 'UNDER_BUDGET',
  ON_BUDGET: 'ON_BUDGET',
  OVER_BUDGET: 'OVER_BUDGET',
  NO_PLANNED_VALUE: 'NO_PLANNED_VALUE',
  AHEAD: 'AHEAD',
  ON_SCHEDULE: 'ON_SCHEDULE',
  BEHIND: 'BEHIND',
} as const;

export type EvmInterpretationCategory =
  (typeof EVM_INTERPRETATION_CATEGORY)[keyof typeof EVM_INTERPRETATION_CATEGORY];

export const EVM_PROJECT_STATUS = {
  NO_DATA: 'SIN_DATOS',
  HEALTHY: 'SALUDABLE',
  AT_RISK: 'EN_RIESGO',
} as const;

export type EvmProjectStatus =
  (typeof EVM_PROJECT_STATUS)[keyof typeof EVM_PROJECT_STATUS];

export interface EvmValues {
  bac: number;
  pv: number;
  ev: number;
  ac: number;
  cv: number;
  sv: number;
  cpi: number | null;
  spi: number | null;
  eac: number | null;
  vac: number | null;
  cpiInterpretation: EvmInterpretation;
  spiInterpretation: EvmInterpretation;
}
