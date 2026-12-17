import sql from 'mssql';
import { getMssqlPool } from '../../shared/database/mssql.client';
import { RecaudacionQueryDto } from './recaudacion.dto';
import { PagoRecaudacionRaw } from './recaudacion.entity';

const CARTERA_NAMES_FALLBACK: Record<number, string> = {
  4: 'Derrama Magisterial',
  15: 'Tramo 5',
  16: 'Convenio / Efectiva Judicial',
  18: 'Pichincha Castigo',
  19: 'Pichincha Carsa',
  22: 'Financiera Confianza',
  29: 'Hipotecario / Administrada',
  30: 'Efectiva Xperto',
  36: 'Caja Metropolitana',
};

export class RecaudacionMssqlRepository {
  async fetchPagosPeriodo(
    filters: RecaudacionQueryDto,
    allowedCarteraIds: number[] | null
  ): Promise<PagoRecaudacionRaw[]> {
    const pool = await getMssqlPool();
    const request = pool.request();

    // Determinar carteras a consultar respetando permisos del usuario
    let targetCarteras: number[] | null = allowedCarteraIds;
    if (filters.carteraId) {
      targetCarteras = [filters.carteraId];
    }

    const carteraIdsParam =
      targetCarteras && targetCarteras.length > 0 ? targetCarteras.join(',') : null;

    // Mes actual y mes anterior (si es enero, solo mes 1 dentro del año consultado para evitar mes 0)
    const mesActualStr = String(filters.mes);
    const mesesParam =
      filters.mes === 1 ? '1' : `${filters.mes - 1},${filters.mes}`;

    request.input('mesAsignacion', sql.Int, filters.mes);
    request.input('anioAsignacion', sql.Int, filters.anio);
    request.input('carteraIds', sql.VarChar(200), carteraIdsParam);
    request.input('mesesForm', sql.VarChar(50), mesesParam);
    request.input('mesFiltro', sql.Int, filters.mes);

    const query = `
      WITH RawData AS (
        SELECT
          marca_temporal,
          LTRIM(RTRIM(ISNULL(asesor, 'SIN ASESOR'))) AS asesor,
          cartera_id,
          NULLIF(LTRIM(RTRIM(cartera)), '') AS cartera,
          LTRIM(RTRIM(CAST(nro_documento AS VARCHAR(30)))) AS nro_documento,
          NULLIF(LTRIM(RTRIM(CAST(nro_cuenta AS VARCHAR(50)))), '') AS nro_cuenta,
          NULLIF(LTRIM(RTRIM(CAST(nro_prestamo AS VARCHAR(50)))), '') AS nro_prestamo,
          NULLIF(LTRIM(RTRIM(CAST(nro_operacion AS VARCHAR(50)))), '') AS nro_operacion,
          CAST(ISNULL(monto, 0) AS DECIMAL(18, 2)) AS monto,
          fecha_pago,
          cluster_tramos,
          compras_otros,
          NULLIF(LTRIM(RTRIM(observacion)), '') AS observacion,
          ISNULL(NULLIF(LTRIM(RTRIM(asignacion_actual)), ''), 'No Asignado') AS asignacion_actual
        FROM Formulario_pagos.dbo.fn_recaudacion_asignacion(
          @mesAsignacion,
          @anioAsignacion,
          @carteraIds,
          @mesesForm
        )
        WHERE MONTH(fecha_pago) = @mesFiltro
          AND YEAR(fecha_pago) = @anioAsignacion
      ),
      Deduplicado AS (
        SELECT *,
          ROW_NUMBER() OVER (
            PARTITION BY
              marca_temporal,
              asesor,
              cartera_id,
              nro_documento,
              ISNULL(nro_cuenta, ''),
              ISNULL(nro_prestamo, ''),
              ISNULL(nro_operacion, ''),
              monto,
              fecha_pago
            ORDER BY
              CASE WHEN asignacion_actual <> 'No Asignado' THEN 0 ELSE 1 END
          ) AS rn
        FROM RawData
      )
      SELECT
        CONVERT(VARCHAR(19), marca_temporal, 120) AS marca_temporal,
        asesor,
        cartera_id,
        cartera,
        nro_documento,
        nro_cuenta,
        nro_prestamo,
        nro_operacion,
        monto,
        CONVERT(VARCHAR(10), fecha_pago, 23) AS fecha_pago,
        cluster_tramos,
        compras_otros,
        observacion,
        asignacion_actual
      FROM Deduplicado
      WHERE rn = 1
      ORDER BY fecha_pago DESC, marca_temporal DESC;
    `;

    const result = await request.query(query);

    return result.recordset.map((row) => {
      const obsLower = (row.observacion || '').toLowerCase();
      const isNoAsignado = row.asignacion_actual === 'No Asignado';
      const isPendiente = obsLower.startsWith('revisar_');

      let estado_clasificacion: PagoRecaudacionRaw['estado_clasificacion'] = 'VALIDO';
      if (isNoAsignado) {
        estado_clasificacion = 'NO_ASIGNADO';
      } else if (isPendiente) {
        estado_clasificacion = 'PENDIENTE_REVISION';
      }

      return {
        ...row,
        monto: Number(row.monto || 0),
        cartera:
          row.cartera ||
          CARTERA_NAMES_FALLBACK[Number(row.cartera_id)] ||
          `Cartera ${row.cartera_id}`,
        estado_clasificacion,
      };
    });
  }
}