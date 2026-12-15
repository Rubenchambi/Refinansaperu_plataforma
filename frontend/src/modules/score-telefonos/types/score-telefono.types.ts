export interface CarteraOption {
  cartera_id: number;
  cartera: string;
  total_registros: number;
}

export interface ScoreTelefonoContactoItem {
  nro_documento: string;
  telefono: string;
  RankingContacto: number;
  ScoreBase: number;
  rango_score: string;
  prioridad_score: string;
  observacion_regla: string;
  cartera_id: number;
  cartera: string;
  estado_asig: string | null;
  capital_deuda: number;
  gestion_mes_actual: string | null;
  resultado_mes_actual: string | null;
  justificacion_mes_actual: string | null;
  fecha_gestion_mes_actual: string | null;
  cant_gestiones_actual: number;
  rango_hora_contacto: string | null;
  primera_gestion: string | null;
  ultima_gestion: string | null;
  intentos: number;
  dias_sin_gestion: number | null;
  ultimo_contacto: string | null;
  n_pagos: number;
  tiene_ce: number;
  tiene_ci: number;
  tiene_nc: number;
  q_equivocado: number;
  q_fallecido: number;
  list_black: string;
  fecha_actualizacion: string;
}

export interface ScoreContactoFilters {
  carteraId: number | '';
  mesAsignacion: number;
  anioAsignacion: number;
  search: string;
  maxRanking: number | '';
  prioridad: string;
  rangoHora: string;
  gestionEstado: 'TODOS' | 'SIN_GESTION' | 'GESTIONADOS' | 'CON_CE' | 'CON_PAGOS';
  soloContactables: boolean;
  page: number;
  limit: number;
}

export interface PaginatedScoreContacto {
  items: ScoreTelefonoContactoItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ScoreContactoResumen {
  clientesUnicos: number;
  telefonosTotales: number;
  porPrioridad: {
    alta: number;
    media: number;
    baja: number;
  };
  mejorFranjaHoraria: {
    rango: string;
    cantidad: number;
    porcentaje: number;
  } | null;
  alertasHigiene: {
    enListaNegra: number;
    fallecidos: number;
    equivocados: number;
    retiradosAsignacion: number;
  };
  ultimaActualizacion: string | null;
}

export type ExportFormato =
  | 'xlsx'
  | 'predictivo_txt'
  | 'predictivo_csv'
  | 'ivr_csv'
  | 'ivr_xlsx';