import { z } from 'zod';

const now = new Date();

export const scoreContactoQuerySchema = z.object({
  carteraId: z.coerce.number().int().positive('Debes seleccionar una cartera válida'),
  mesAsignacion: z.coerce.number().int().min(1).max(12).default(now.getMonth() + 1),
  anioAsignacion: z.coerce.number().int().min(2020).max(2100).default(now.getFullYear()),
  search: z.string().trim().optional(),
  maxRanking: z.coerce.number().int().min(1).max(20).optional(),
  prioridad: z.string().trim().toUpperCase().optional(),
  rangoHora: z.string().trim().optional(),
  gestionEstado: z
    .enum(['TODOS', 'SIN_GESTION', 'GESTIONADOS', 'CON_CE', 'CON_PAGOS'])
    .default('TODOS'),
  soloContactables: z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(25),
});

export const exportFormatoEnum = z.enum([
  'xlsx',
  'predictivo_txt',
  'predictivo_csv',
  'ivr_csv',
  'ivr_xlsx',
]);

export type ExportFormato = z.infer<typeof exportFormatoEnum>;

export const exportContactoQuerySchema = scoreContactoQuerySchema
  .omit({ page: true, limit: true })
  .extend({
    formato: exportFormatoEnum.default('xlsx'),
  });

export type ScoreContactoQueryDto = z.infer<typeof scoreContactoQuerySchema>;