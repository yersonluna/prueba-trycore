export const INDEX_THRESHOLD = 1;
const COLOMBIAN_NUMBER = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const COLOMBIAN_INDEX = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function formatAmount(value: number | null): string {
  return value === null ? '—' : COLOMBIAN_NUMBER.format(value);
}

export function formatIndex(value: number | null): string {
  return value === null ? '—' : COLOMBIAN_INDEX.format(value);
}

export function getIndexTone(value: number | null): 'good' | 'bad' | 'neutral' {
  if (value === null) return 'neutral';
  return Number(formatIndex(value).replace(/\./g, '').replace(',', '.')) >=
    INDEX_THRESHOLD
    ? 'good'
    : 'bad';
}

export function getProjectStatusLabel(status: string): string {
  if (status === 'SALUDABLE') return 'Saludable';
  if (status === 'EN_RIESGO') return 'En riesgo';
  return 'Sin datos';
}

export function getProjectStatusTone(
  status: string,
): 'good' | 'bad' | 'neutral' {
  if (status === 'SALUDABLE') return 'good';
  if (status === 'EN_RIESGO') return 'bad';
  return 'neutral';
}

export function getIndexIcon(value: number | null): string {
  if (value === null) return '○';
  return getIndexTone(value) === 'good' ? '✓' : '!';
}
