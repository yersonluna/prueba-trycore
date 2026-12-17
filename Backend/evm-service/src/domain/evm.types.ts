export interface EvmActivityInput {
  activityId: string;
  name: string;
  bac: string | number;
  plannedPercentage: string | number;
  completedPercentage: string | number;
  ac: string | number;
}

export interface EvmInterpretation {
  category: string;
  text: string;
}

export interface EvmValues {
  bac: number;
  pv: number | null;
  ev: number | null;
  ac: number | null;
  cv: number | null;
  sv: number | null;
  cpi: number | null;
  spi: number | null;
  eac: number | null;
  vac: number | null;
  cpiInterpretation: EvmInterpretation | null;
  spiInterpretation: EvmInterpretation;
}
