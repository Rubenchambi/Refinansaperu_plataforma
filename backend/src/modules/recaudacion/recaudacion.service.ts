import { prisma } from '../../shared/database/prisma.client';
import { AppError } from '../../shared/middlewares/error.middleware';
import { RecaudacionQueryDto } from './recaudacion.dto';
import {
  EvolucionDiariaItem,
  RankingAsesorItem,
  RecaudacionDashboardData,
  ResumenCarteraItem,
} from './recaudacion.entity';
import { recaudacionExport } from './recaudacion.export';
import { RecaudacionMssqlRepository } from './recaudacion.mssql.repository';

export class RecaudacionService {
  constructor(private readonly repo: RecaudacionMssqlRepository) {}

  private async getAllowedCarteras(userId: number, role: string): Promise<number[] | null> {
    if (role === 'ADMIN') return null;
    const rows = await prisma.userCartera.findMany({
      where: { userId },
      select: { carteraId: true },
    });
    return rows.map((r) => r.carteraId);
  }

  async getDashboardData(
    userId: number,
    role: string,
    filters: RecaudacionQueryDto
  ): Promise<RecaudacionDashboardData> {
    const allowed = await this.getAllowedCarteras(userId, role);

    if (allowed !== null && allowed.length === 0) {
      return {
        kpis: {
          recuperoValido: 0,
          pagosValidos: 0,
          ticketPromedio: 0,
          pendientesCantidad: 0,
          pendientesMonto: 0,
          noAsignadosCantidad: 0,
          noAsignadosMonto: 0,
          revisadosCantidad: 0,
        },
        evolucionDiaria: [],
        porCartera: [],
        rankingAsesores: [],
        detallePagos: [],
      };
    }

    if (filters.carteraId && allowed !== null && !allowed.includes(filters.carteraId)) {
      throw new AppError(403, 'No tienes permisos para consultar esta cartera');
    }

    const pagos = await this.repo.fetchPagosPeriodo(filters, allowed);

    // 1. KPIs Globales del Periodo/Cartera
    let recuperoValido = 0;
    let pagosValidos = 0;
    let pendientesCantidad = 0;
    let pendientesMonto = 0;
    let noAsignadosCantidad = 0;
    let noAsignadosMonto = 0;
    let revisadosCantidad = 0;

    const diariaMap = new Map<string, EvolucionDiariaItem>();
    const carteraMap = new Map<
      number,
      ResumenCarteraItem & { asesoresSet: Set<string> }
    >();
    const asesorCarteraMap = new Map<string, RankingAsesorItem>();

    for (const p of pagos) {
      const isValido = p.estado_clasificacion === 'VALIDO';
      const isPendiente = p.estado_clasificacion === 'PENDIENTE_REVISION';
      const isNoAsig = p.estado_clasificacion === 'NO_ASIGNADO';
      const isRevisado = (p.observacion || '').toLowerCase().startsWith('revisado_');

      if (!carteraMap.has(p.cartera_id)) {
        carteraMap.set(p.cartera_id, {
          cartera_id: p.cartera_id,
          cartera: p.cartera,
          recupero_valido: 0,
          pagos_validos: 0,
          ticket_promedio: 0,
          asesores_con_pago: 0,
          pendientes_revision: 0,
          monto_pendiente: 0,
          no_asignados: 0,
          monto_no_asignado: 0,
          asesoresSet: new Set<string>(),
        });
      }
      const cEntry = carteraMap.get(p.cartera_id)!;

      if (isValido) {
        recuperoValido += p.monto;
        pagosValidos += 1;
        if (isRevisado) revisadosCantidad += 1;

        // Evolución diaria
        const dEntry = diariaMap.get(p.fecha_pago) || {
          fecha: p.fecha_pago,
          recupero_valido: 0,
          pagos_validos: 0,
        };
        dEntry.recupero_valido += p.monto;
        dEntry.pagos_validos += 1;
        diariaMap.set(p.fecha_pago, dEntry);

        // Cartera
        cEntry.recupero_valido += p.monto;
        cEntry.pagos_validos += 1;
        cEntry.asesoresSet.add(p.asesor);
      } else if (isPendiente) {
        pendientesCantidad += 1;
        pendientesMonto += p.monto;
        cEntry.pendientes_revision += 1;
        cEntry.monto_pendiente += p.monto;
      } else if (isNoAsig) {
        noAsignadosCantidad += 1;
        noAsignadosMonto += p.monto;
        cEntry.no_asignados += 1;
        cEntry.monto_no_asignado += p.monto;
      }

      // Agrupación Asesor dentro de su Cartera (solo si está asignado)
      if (!isNoAsig) {
        const key = `${p.cartera_id}::${p.asesor}`;
        if (!asesorCarteraMap.has(key)) {
          asesorCarteraMap.set(key, {
            posicion: 0,
            cartera_id: p.cartera_id,
            cartera: p.cartera,
            asesor: p.asesor,
            recupero_valido: 0,
            pagos_validos: 0,
            ticket_promedio: 0,
            pendientes_revision: 0,
          });
        }
        const aEntry = asesorCarteraMap.get(key)!;
        if (isValido) {
          aEntry.recupero_valido += p.monto;
          aEntry.pagos_validos += 1;
        } else if (isPendiente) {
          aEntry.pendientes_revision += 1;
        }
      }
    }

    const porCartera: ResumenCarteraItem[] = Array.from(carteraMap.values())
      .map(({ asesoresSet, ...rest }) => ({
        ...rest,
        asesores_con_pago: asesoresSet.size,
        ticket_promedio:
          rest.pagos_validos > 0 ? rest.recupero_valido / rest.pagos_validos : 0,
      }))
      .sort((a, b) => b.recupero_valido - a.recupero_valido);

    // Ranking separado por cartera (PARTITION BY cartera_id)
    const groupedByCartera = new Map<number, RankingAsesorItem[]>();
    for (const item of asesorCarteraMap.values()) {
      item.ticket_promedio =
        item.pagos_validos > 0 ? item.recupero_valido / item.pagos_validos : 0;
      const list = groupedByCartera.get(item.cartera_id) || [];
      list.push(item);
      groupedByCartera.set(item.cartera_id, list);
    }

    const rankingAsesores: RankingAsesorItem[] = [];
    for (const [, list] of groupedByCartera.entries()) {
      list.sort((a, b) => b.recupero_valido - a.recupero_valido);
      list.forEach((item, idx) => {
        item.posicion = idx + 1;
        rankingAsesores.push(item);
      });
    }

    // Filtrar tabla de detalle según pestaña de auditoría o búsqueda
    let detallePagos = pagos;
    if (filters.estadoFiltro === 'VALIDOS') {
      detallePagos = detallePagos.filter((p) => p.estado_clasificacion === 'VALIDO');
    } else if (filters.estadoFiltro === 'PENDIENTES') {
      detallePagos = detallePagos.filter((p) => p.estado_clasificacion === 'PENDIENTE_REVISION');
    } else if (filters.estadoFiltro === 'NO_ASIGNADOS') {
      detallePagos = detallePagos.filter((p) => p.estado_clasificacion === 'NO_ASIGNADO');
    } else if (filters.estadoFiltro === 'REVISADOS') {
      detallePagos = detallePagos.filter((p) =>
        (p.observacion || '').toLowerCase().startsWith('revisado_')
      );
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      detallePagos = detallePagos.filter(
        (p) =>
          p.nro_documento.toLowerCase().includes(q) ||
          p.asesor.toLowerCase().includes(q) ||
          (p.nro_cuenta || '').toLowerCase().includes(q) ||
          (p.nro_operacion || '').toLowerCase().includes(q)
      );
    }

    return {
      kpis: {
        recuperoValido,
        pagosValidos,
        ticketPromedio: pagosValidos > 0 ? recuperoValido / pagosValidos : 0,
        pendientesCantidad,
        pendientesMonto,
        noAsignadosCantidad,
        noAsignadosMonto,
        revisadosCantidad,
      },
      evolucionDiaria: Array.from(diariaMap.values()).sort((a, b) =>
        a.fecha.localeCompare(b.fecha)
      ),
      porCartera,
      rankingAsesores,
      detallePagos,
    };
  }

  async exportExcel(
    userId: number,
    role: string,
    filters: RecaudacionQueryDto
  ): Promise<{ buffer: Buffer; filename: string }> {
    const data = await this.getDashboardData(userId, role, filters);
    const buffer = await recaudacionExport.buildInformeExcel(data, filters.anio, filters.mes);
    const carteraTag = filters.carteraId ? `_C${filters.carteraId}` : '_TODAS';
    const filename = `INFORME_RECAUDACION_${filters.anio}${String(filters.mes).padStart(2, '0')}${carteraTag}.xlsx`;
    return { buffer, filename };
  }
}