import ExcelJS from 'exceljs';
import { RecaudacionDashboardData } from './recaudacion.entity';

export const recaudacionExport = {
  async buildInformeExcel(
    data: RecaudacionDashboardData,
    anio: number,
    mes: number
  ): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();

    // Hoja 1: Resumen por Cartera
    const wsCarteras = workbook.addWorksheet('Resumen_Carteras');
    wsCarteras.columns = [
      { header: 'CARTERA_ID', key: 'cartera_id', width: 14 },
      { header: 'CARTERA', key: 'cartera', width: 28 },
      { header: 'RECUPERO_VALIDO_S/', key: 'recupero_valido', width: 20 },
      { header: 'PAGOS_VALIDOS', key: 'pagos_validos', width: 16 },
      { header: 'TICKET_PROMEDIO_S/', key: 'ticket_promedio', width: 20 },
      { header: 'ASESORES_CON_PAGO', key: 'asesores_con_pago', width: 18 },
      { header: 'PENDIENTES_CANT', key: 'pendientes_revision', width: 18 },
      { header: 'PENDIENTES_MONTO_S/', key: 'monto_pendiente', width: 20 },
      { header: 'NO_ASIGNADOS_CANT', key: 'no_asignados', width: 18 },
      { header: 'NO_ASIGNADOS_MONTO_S/', key: 'monto_no_asignado', width: 22 },
    ];
    wsCarteras.addRows(data.porCartera);

    // Hoja 2: Ranking de Asesores por Cartera
    const wsRanking = workbook.addWorksheet('Ranking_Asesores');
    wsRanking.columns = [
      { header: 'POSICION', key: 'posicion', width: 12 },
      { header: 'CARTERA', key: 'cartera', width: 26 },
      { header: 'ASESOR', key: 'asesor', width: 32 },
      { header: 'RECUPERO_VALIDO_S/', key: 'recupero_valido', width: 20 },
      { header: 'PAGOS_VALIDOS', key: 'pagos_validos', width: 16 },
      { header: 'TICKET_PROMEDIO_S/', key: 'ticket_promedio', width: 20 },
      { header: 'PENDIENTES_REV', key: 'pendientes_revision', width: 16 },
    ];
    wsRanking.addRows(data.rankingAsesores);

    // Hoja 3: Detalle Completo de Pagos (Texto en DNI/Cuentas/Operación)
    const wsDetalle = workbook.addWorksheet('Detalle_Pagos');
    wsDetalle.columns = [
      { header: 'FECHA_PAGO', key: 'fecha_pago', width: 14 },
      { header: 'MARCA_TEMPORAL', key: 'marca_temporal', width: 20 },
      { header: 'ESTADO_CONTROL', key: 'estado_clasificacion', width: 20 },
      { header: 'CARTERA_ID', key: 'cartera_id', width: 12 },
      { header: 'CARTERA', key: 'cartera', width: 24 },
      { header: 'ASESOR', key: 'asesor', width: 30 },
      { header: 'NRO_DOCUMENTO', key: 'nro_documento', width: 16 },
      { header: 'NRO_CUENTA', key: 'nro_cuenta', width: 18 },
      { header: 'NRO_PRESTAMO', key: 'nro_prestamo', width: 18 },
      { header: 'NRO_OPERACION', key: 'nro_operacion', width: 18 },
      { header: 'MONTO', key: 'monto', width: 14 },
      { header: 'OBSERVACION', key: 'observacion', width: 22 },
      { header: 'ASIGNACION_ACTUAL', key: 'asignacion_actual', width: 22 },
    ];

    wsDetalle.getColumn('nro_documento').numFmt = '@';
    wsDetalle.getColumn('nro_cuenta').numFmt = '@';
    wsDetalle.getColumn('nro_prestamo').numFmt = '@';
    wsDetalle.getColumn('nro_operacion').numFmt = '@';

    for (const p of data.detallePagos) {
      wsDetalle.addRow({
        ...p,
        nro_documento: String(p.nro_documento ?? ''),
        nro_cuenta: String(p.nro_cuenta ?? ''),
        nro_prestamo: String(p.nro_prestamo ?? ''),
        nro_operacion: String(p.nro_operacion ?? ''),
      });
    }

    // Estilizar cabeceras de las 3 hojas
    [wsCarteras, wsRanking, wsDetalle].forEach((sheet) => {
      const header = sheet.getRow(1);
      header.font = { bold: true, color: { argb: 'FF0F172A' }, size: 10 };
      header.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD1FAE5' },
      };
      header.height = 24;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  },
};