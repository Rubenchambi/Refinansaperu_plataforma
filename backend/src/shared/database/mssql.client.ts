import sql from 'mssql';
import { env } from '../../config/env.config';

const sqlConfig: sql.config = {
  user: env.MSSQL_USER,
  password: env.MSSQL_PASSWORD,
  server: env.MSSQL_HOST,
  port: env.MSSQL_PORT,
  database: env.MSSQL_DATABASE,
  options: {
    encrypt: env.MSSQL_ENCRYPT,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let poolPromise: Promise<sql.ConnectionPool> | null = null;

export async function getMssqlPool(): Promise<sql.ConnectionPool> {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(sqlConfig)
      .connect()
      .then((pool) => {
        console.log('✅ Conectado a SQL Server (telefonosCobranza)');
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

export { sql };