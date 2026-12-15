import { z } from 'zod';

const roleEnum = z.enum(['ADMIN', 'SUPERVISOR', 'ANALISTA']);
const sexoEnum = z.enum(['M', 'F']);
const estadoEnum = z.enum(['ACTIVO', 'SUSPENDIDO', 'RETIRADO']);

export const createUserSchema = z.object({
  nroDocumento: z
    .string()
    .trim()
    .regex(/^\d{8,20}$/, 'El número de documento debe tener entre 8 y 20 dígitos'),
  email: z.string().trim().toLowerCase().email('Correo electrónico inválido'),
  fullName: z.string().trim().min(3, 'El nombre completo debe tener al menos 3 caracteres').max(150),
  telefono: z
    .string()
    .trim()
    .regex(/^\d{9}$/, 'El teléfono debe tener 9 dígitos')
    .optional()
    .nullable(),
  direccion: z.string().trim().max(250).optional().nullable(),
  sexo: sexoEnum.optional().nullable(),
  fechaNac: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), 'Fecha de nacimiento inválida')
    .transform((val) => new Date(val))
    .optional()
    .nullable(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: roleEnum.default('ANALISTA'),
  estado: z.enum(['ACTIVO', 'SUSPENDIDO']).default('ACTIVO'),
  carteraIds: z.array(z.number().int().positive()).default([]),
});

export const updateUserSchema = z.object({
  nroDocumento: z
    .string()
    .trim()
    .regex(/^\d{8,20}$/, 'El número de documento debe tener entre 8 y 20 dígitos')
    .optional(),
  email: z.string().trim().toLowerCase().email('Correo electrónico inválido').optional(),
  fullName: z.string().trim().min(3).max(150).optional(),
  telefono: z
    .string()
    .trim()
    .regex(/^\d{9}$/, 'El teléfono debe tener 9 dígitos')
    .optional()
    .nullable(),
  direccion: z.string().trim().max(250).optional().nullable(),
  sexo: sexoEnum.optional().nullable(),
  fechaNac: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), 'Fecha de nacimiento inválida')
    .transform((val) => new Date(val))
    .optional()
    .nullable(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').optional(),
  role: roleEnum.optional(),
  estado: z.enum(['ACTIVO', 'SUSPENDIDO']).optional(),
  carteraIds: z.array(z.number().int().positive()).optional(),
});

export const listUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: roleEnum.optional(),
  estado: estadoEnum.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const resetPasswordSchema = z.object({
  temporaryPassword: z
    .string()
    .min(6, 'La contraseña temporal debe tener al menos 6 caracteres')
    .optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;