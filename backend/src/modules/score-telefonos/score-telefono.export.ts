import ExcelJS from 'exceljs';
import { ScoreTelefonoContactoItem } from './score-telefono.entity';

function formatPhonePeru51(rawPhone: string | null | undefined): string {
  const clean = String(rawPhone ?? '').replace(/\D/g, '');
  if (!clean) return '';
  return clean.startsWith('51') && clean.length === 11 ? clean : `51${clean}`;
}

export const scoreTelefonoExport = {
  // 1. Excel Analítico Completo
  async buildAnaliticoExcelBuffer(items: ScoreTelefonoContactoItem[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Score_Contacto', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    sheet.columns = [
      { header: 'NRO_DOCUMENTO', key: 'nro_documento', width: 16 },
      { header: 'TELEFONO', key: 'telefono', width: 14 },
      { header: 'RANKING', key: 'RankingContacto', width: 10 },
      { header: 'SCORE_BASE', key: 'ScoreBase', width: 12 },
      { header: 'RANGO_SCORE', key: 'rango_score', width: 16 },
      { header: 'PRIORIDAD', key: 'prioridad_score', width: 12 },
      { header: 'OBSERVACION_REGLA', key: 'observacion_regla', width: 38 },
      { header: 'CARTERA_ID', key: 'cartera_id', width: 12 },
      { header: 'CARTERA', key: 'cartera', width: 22 },
      { header: 'ESTADO_ASIG', key: 'estado_asig', width: 18 },
      { header: 'CAPITAL_DEUDA', key: 'capital_deuda', width: 15 },
      { header: 'GESTION_MES_ACTUAL', key: 'gestion_mes_actual', width: 20 },
      { header: 'RESULTADO_MES', key: 'resultado_mes_actual', width: 15 },
      { header: 'JUSTIFICACION_MES', key: 'justificacion_mes_actual', width: 22 },
      { header: 'FECHA_GESTION_MES', key: 'fecha_gestion_mes_actual', width: 20 },
      { header: 'CANT_GESTIONES_MES', key: 'cant_gestiones_actual', width: 18 },
      { header: 'RANGO_HORA_CONTACTO', key: 'rango_hora_contacto', width: 20 },
      { header: 'PRIMERA_GESTION', key: 'primera_gestion', width: 16 },
      { header: 'ULTIMA_GESTION', key: 'ultima_gestion', width: 16 },
      { header: 'INTENTOS', key: 'intentos', width: 11 },
      { header: 'DIAS_SIN_GESTION', key: 'dias_sin_gestion', width: 17 },
      { header: 'ULTIMO_CONTACTO', key: 'ultimo_contacto', width: 16 },
      { header: 'N_PAGOS', key: 'n_pagos', width: 10 },
      { header: 'TIENE_CE', key: 'tiene_ce', width: 10 },
      { header: 'TIENE_CI', key: 'tiene_ci', width: 10 },
      { header: 'TIENE_NC', key: 'tiene_nc', width: 10 },
      { header: 'Q_EQUIVOCADO', key: 'q_equivocado', width: 14 },
      { header: 'Q_FALLECIDO', key: 'q_fallecido', width: 13 },
      { header: 'LISTA_NEGRA', key: 'list_black', width: 24 },
      { header: 'FECHA_ACTUALIZACION', key: 'fecha_actualizacion', width: 20 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FF0F172A' }, size: 10 };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0F2FE' },
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 24;

    sheet.getColumn('nro_documento').numFmt = '@';
    sheet.getColumn('telefono').numFmt = '@';

    for (const item of items) {
      sheet.addRow({
        ...item,
        nro_documento: String(item.nro_documento ?? '').trim(),
        telefono: String(item.telefono ?? '').trim(),
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  },

  // 2. Formato Predictivo (TXT o CSV delimitado por "|")
  // Cabecera: telefono|cliente_id|cartera_id
  buildPredictivoPipe(items: ScoreTelefonoContactoItem[]): string {
    const header = 'telefono|cliente_id|cartera_id';
    const rows = items.map((item) => {
      const telefono = String(item.telefono ?? '').trim();
      const clienteId = String(item.nro_documento ?? '').trim();
      const carteraId = item.cartera_id;
      return `${telefono}|${clienteId}|${carteraId}`;
    });

    return [header, ...rows].join('\r\n');
  },

  // 3A. Formato IVR CSV delimitado por "," con prefijo 51 en teléfono
  // Cabecera: cliente_id,telefono
  buildIvrCsv(items: ScoreTelefonoContactoItem[]): string {
    const header = 'cliente_id,telefono';
    const rows = items.map((item) => {
      const clienteId = String(item.nro_documento ?? '').trim();
      const telefono51 = formatPhonePeru51(item.telefono);
      return `${clienteId},${telefono51}`;
    });

    return [header, ...rows].join('\r\n');
  },

  // 3B. Formato IVR Excel (.xlsx) con prefijo 51 en teléfono y formato texto (@)
  async buildIvrExcelBuffer(items: ScoreTelefonoContactoItem[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Base_IVR');

    sheet.columns = [
      { header: 'cliente_id', key: 'cliente_id', width: 16 },
      { header: 'telefono', key: 'telefono', width: 16 },
    ];

    sheet.getColumn('cliente_id').numFmt = '@';
    sheet.getColumn('telefono').numFmt = '@';

    for (const item of items) {
      sheet.addRow({
        cliente_id: String(item.nro_documento ?? '').trim(),
        telefono: formatPhonePeru51(item.telefono),
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  },
};