import { z } from 'zod';

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .max(150, 'El nombre admite máximo 150 caracteres.'),
  description: z
    .string()
    .max(500, 'La descripción admite máximo 500 caracteres.'),
  cutDate: z
    .string()
    .refine(
      (value) => value === '' || !Number.isNaN(Date.parse(value)),
      'Ingresa una fecha válida en formato AAAA-MM-DD.',
    ),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
