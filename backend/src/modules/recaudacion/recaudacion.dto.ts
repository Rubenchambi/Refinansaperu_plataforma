import { z } from 'zod';

const now = new Date();

export const recaudacionQuerySchema = z.object({
  anio: z.coerce.number().int().min(2024).max(2100).default(now.getFullYear()),
  mes: z.coerce.number().int().min(1).max(12).default(now.getMonth() + 1),
  carteraId: z.coerce.number().int().positive().optional(),
  estadoFiltro: z
    .enum(['TODOS', 'VALIDOS', 'PENDIENTES', 'REVISADOS', 'NO_ASIGNADOS'])
    .default('TODOS'),
  search: z.string().trim().optional(),
});

export type RecaudacionQueryDto = z.infer<typeof recaudacionQuerySchema>;