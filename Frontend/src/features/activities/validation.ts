import { z } from 'zod';

export function parseAmount(value: string): number {
  const normalized = value.trim().includes(',')
    ? value.trim().replace(/\./g, '').replace(',', '.')
    : value.trim();
  return Number(normalized);
}

const amountField = (label: string) =>
  z
    .string()
    .min(1, `${label} es obligatorio.`)
    .refine(
      (value) => Number.isFinite(parseAmount(value)),
      'Ingresa un monto válido.',
    )
    .refine(
      (value) => parseAmount(value) >= 0,
      'El monto debe ser mayor o igual a cero.',
    );

const percentageField = (label: string) =>
  z
    .string()
    .min(1, `${label} es obligatorio.`)
    .refine(
      (value) => Number.isFinite(parseAmount(value)),
      'Ingresa un porcentaje válido.',
    )
    .refine(
      (value) => parseAmount(value) >= 0 && parseAmount(value) <= 100,
      'El porcentaje debe estar entre 0 y 100.',
    );

export const activitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .max(120, 'El nombre admite máximo 120 caracteres.'),
  budgetAtCompletion: amountField('El BAC'),
  plannedPercentage: percentageField('El porcentaje planificado'),
  completedPercentage: percentageField('El porcentaje completado'),
  actualCost: amountField('El costo real'),
});

export type ActivityFormValues = z.infer<typeof activitySchema>;
