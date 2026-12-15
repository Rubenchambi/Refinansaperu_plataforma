import { getMssqlPool, sql } from '../../shared/database/mssql.client';
import {
  CarteraOption,
  PaginatedScoreContacto,
  ScoreContactoFilters,
  ScoreContactoResumen,
  ScoreTelefonoContactoItem,
} from './score-telefono.entity';
import { IScoreTelefonoRepository } from './score-telefono.repository.interface';

export class ScoreTelefonoSqlRepository implements IScoreTelefonoRepository {
  private buildWhereClause(
    request: sql.Request,
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): string {
    request.input('carteraId', sql.Int, filters.carteraId);
    request.input('mesAsignacion', sql.Int, filters.mesAsignacion);
    request.input('anioAsignacion', sql.Int, filters.anioAsignacion);

    const conditions: string[] = ['t.cartera_id = @carteraId'];

    if (filters.search) {
      request.input('search', sql.VarChar(50), `%${filters.search}%`);
      conditions.push('(t.dni LIKE @search OR t.telefono_top LIKE @search)');
    }

    if (filters.maxRanking) {
      request.input('maxRanking', sql.Int, filters.maxRanking);
      conditions.push('t.RankingContacto <= @maxRanking');
    }

    if (filters.prioridad) {
      request.input('prioridad', sql.VarChar(30), filters.prioridad);
      conditions.push('UPPER(t.prioridad_score) = @prioridad');
    }

    if (filters.rangoHora) {
      request.input('rangoHora', sql.VarChar(30), filters.rangoHora);
      conditions.push('t.rango_hora_contacto = @rangoHora');
    }

    if (filters.gestionEstado === 'SIN_GESTION') {
      conditions.push("(t.gestion_mes_actual = 'SIN GESTION' OR t.gestion_mes_actual IS NULL)");
    } else if (filters.gestionEstado === 'GESTIONADOS') {
      conditions.push("(t.gestion_mes_actual IS NOT NULL AND t.gestion_mes_actual <> 'SIN GESTION')");
    } else if (filters.gestionEstado === 'CON_CE') {
      conditions.push('t.tiene_ce = 1');
    } else if (filters.gestionEstado === 'CON_PAGOS') {
      conditions.push('t.n_pagos > 0');
    }

    if (filters.soloContactables) {
      conditions.push("t.list_black = 'No esta en la lista negra'");
      conditions.push('ISNULL(t.q_fallecido, 0) = 0');
      conditions.push('ISNULL(t.q_equivocado, 0) < 2');
      conditions.push("(m.estado_expedientes IS NULL OR m.estado_expedientes NOT LIKE 'RETIRADOS%')");
    }

    return `WHERE ${conditions.join(' AND ')}`;
  }

  private getBaseSelectColumns(): string {
    return `
      CAST(t.dni AS VARCHAR(20)) AS nro_documento,
      CAST(t.telefono_top AS VARCHAR(20)) AS telefono,
      t.RankingContacto,
      t.ScoreBase,
      t.rango_score,
      t.prioridad_score,
      t.observacion_regla,
      t.cartera_id,
      t.cartera,
      m.estado_expedientes AS estado_asig,
      ISNULL(t.capital_deuda, 0) AS capital_deuda,
      t.gestion_mes_actual,
      t.resultado_mes_actual,
      t.justificacion_mes_actual,
      CONVERT(VARCHAR(19), t.fecha_gestion_mes_actual, 120) AS fecha_gestion_mes_actual,
      ISNULL(t.cant_gestiones_actual, 0) AS cant_gestiones_actual,
      t.rango_hora_contacto,
      CONVERT(VARCHAR(10), t.primera_gestion, 120) AS primera_gestion,
      CONVERT(VARCHAR(10), t.ultima_gestion, 120) AS ultima_gestion,
      ISNULL(t.intentos, 0) AS intentos,
      t.dias_sin_gestion,
      CONVERT(VARCHAR(10), t.ultimo_contacto, 120) AS ultimo_contacto,
      ISNULL(t.n_pagos, 0) AS n_pagos,
      ISNULL(t.tiene_ce, 0) AS tiene_ce,
      ISNULL(t.tiene_ci, 0) AS tiene_ci,
      ISNULL(t.tiene_nc, 0) AS tiene_nc,
      ISNULL(t.q_equivocado, 0) AS q_equivocado,
      ISNULL(t.q_fallecido, 0) AS q_fallecido,
      t.list_black,
      CONVERT(VARCHAR(19), t.fecha_actualizacion, 120) AS fecha_actualizacion
    `;
  }

  private getBaseFromJoin(): string {
    return `
      FROM telefonosCobranza.dbo.score_telefonos_contacto AS t
      LEFT JOIN Asignacion.dbo.matr_metr_2025 AS m
        ON m.nro_documento = t.dni
        AND m.mes_asignacion = @mesAsignacion
        AND m.año_asignacion = @anioAsignacion
        AND m.estado = 'Activo'
    `;
  }

  async getCarterasDisponibles(allowedCarteraIds: number[] | null): Promise<CarteraOption[]> {
    const pool = await getMssqlPool();
    const request = pool.request();

    let where = '';
    if (allowedCarteraIds !== null) {
      if (allowedCarteraIds.length === 0) return [];
      where = `WHERE cartera_id IN (${allowedCarteraIds.map((id) => Number(id)).join(',')})`;
    }

    const result = await request.query(`
      SELECT
        cartera_id,
        MAX(cartera) AS cartera,
        COUNT(*) AS total_registros
      FROM telefonosCobranza.dbo.score_telefonos_contacto
      ${where}
      GROUP BY cartera_id
      ORDER BY MAX(cartera) ASC
    `);

    return result.recordset;
  }

  async findContactoPaginated(filters: ScoreContactoFilters): Promise<PaginatedScoreContacto> {
    const pool = await getMssqlPool();
    const request = pool.request();
    const whereClause = this.buildWhereClause(request, filters);
    const offset = (filters.page - 1) * filters.limit;

    request.input('offset', sql.Int, offset);
    request.input('limit', sql.Int, filters.limit);

    const countQuery = `
      SELECT COUNT(*) AS total
      ${this.getBaseFromJoin()}
      ${whereClause}
    `;

    const dataQuery = `
      SELECT ${this.getBaseSelectColumns()}
      ${this.getBaseFromJoin()}
      ${whereClause}
      ORDER BY t.dni DESC, t.RankingContacto ASC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `;

    const [countRes, dataRes] = await Promise.all([
      request.query(countQuery),
      request.query(dataQuery),
    ]);

    const total = countRes.recordset[0]?.total || 0;

    return {
      items: dataRes.recordset,
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit) || 1,
      },
    };
  }

  async findContactoAllForExport(
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): Promise<ScoreTelefonoContactoItem[]> {
    const pool = await getMssqlPool();
    const request = pool.request();
    const whereClause = this.buildWhereClause(request, filters);

    const query = `
      SELECT ${this.getBaseSelectColumns()}
      ${this.getBaseFromJoin()}
      ${whereClause}
      ORDER BY t.dni DESC, t.RankingContacto ASC
    `;

    const result = await request.query(query);
    return result.recordset;
  }

  async getContactoResumen(
    filters: Omit<ScoreContactoFilters, 'page' | 'limit'>
  ): Promise<ScoreContactoResumen> {
    const pool = await getMssqlPool();
    const request = pool.request();
    const whereClause = this.buildWhereClause(request, filters);

    const kpiQuery = `
      SELECT
        COUNT(DISTINCT t.dni) AS clientesUnicos,
        COUNT(*) AS telefonosTotales,
        SUM(CASE WHEN UPPER(t.prioridad_score) = 'ALTA' THEN 1 ELSE 0 END) AS alta,
        SUM(CASE WHEN UPPER(t.prioridad_score) = 'MEDIA' THEN 1 ELSE 0 END) AS media,
        SUM(CASE WHEN UPPER(t.prioridad_score) = 'BAJA' THEN 1 ELSE 0 END) AS baja,
        SUM(CASE WHEN t.list_black <> 'No esta en la lista negra' THEN 1 ELSE 0 END) AS enListaNegra,
        SUM(CASE WHEN ISNULL(t.q_fallecido, 0) > 0 THEN 1 ELSE 0 END) AS fallecidos,
        SUM(CASE WHEN ISNULL(t.q_equivocado, 0) > 0 THEN 1 ELSE 0 END) AS equivocados,
        SUM(CASE WHEN m.estado_expedientes LIKE 'RETIRADOS%' THEN 1 ELSE 0 END) AS retiradosAsignacion,
        CONVERT(VARCHAR(19), MAX(t.fecha_actualizacion), 120) AS ultimaActualizacion
      ${this.getBaseFromJoin()}
      ${whereClause}
    `;

    const horaQuery = `
      SELECT TOP 1
        t.rango_hora_contacto AS rango,
        COUNT(*) AS cantidad
      ${this.getBaseFromJoin()}
      ${whereClause}
        AND t.rango_hora_contacto IS NOT NULL
        AND t.rango_hora_contacto <> '[0]'
      GROUP BY t.rango_hora_contacto
      ORDER BY COUNT(*) DESC
    `;

    const [kpiRes, horaRes] = await Promise.all([
      request.query(kpiQuery),
      request.query(horaQuery),
    ]);

    const kpi = kpiRes.recordset[0];
    const topHora = horaRes.recordset[0];
    const telefonosTotales = kpi?.telefonosTotales || 0;

    return {
      clientesUnicos: kpi?.clientesUnicos || 0,
      telefonosTotales,
      porPrioridad: {
        alta: kpi?.alta || 0,
        media: kpi?.media || 0,
        baja: kpi?.baja || 0,
      },
      mejorFranjaHoraria: topHora
        ? {
            rango: topHora.rango,
            cantidad: topHora.cantidad,
            porcentaje:
              telefonosTotales > 0 ? Math.round((topHora.cantidad / telefonosTotales) * 100) : 0,
          }
        : null,
      alertasHigiene: {
        enListaNegra: kpi?.enListaNegra || 0,
        fallecidos: kpi?.fallecidos || 0,
        equivocados: kpi?.equivocados || 0,
        retiradosAsignacion: kpi?.retiradosAsignacion || 0,
      },
      ultimaActualizacion: kpi?.ultimaActualizacion || null,
    };
  }
}