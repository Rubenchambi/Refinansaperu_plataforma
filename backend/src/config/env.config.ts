import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('4000').transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('8h'),

  // SQL Server
  MSSQL_HOST: z.string().min(1, 'MSSQL_HOST es obligatorio'),
  MSSQL_PORT: z.string().default('1433').transform(Number),
  MSSQL_USER: z.string().min(1, 'MSSQL_USER es obligatorio'),
  MSSQL_PASSWORD: z.string().min(1, 'MSSQL_PASSWORD es obligatorio'),
  MSSQL_DATABASE: z.string().default('telefonosCobranza'),
  MSSQL_ENCRYPT: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Error en variables de entorno:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;