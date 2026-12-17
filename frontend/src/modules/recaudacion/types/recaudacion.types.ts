export interface PagoRecaudacionRaw {
  marca_temporal: string;
  asesor: string;
  cartera_id: number;
  cartera: string;
  nro_documento: string;
  nro_cuenta: string | null;
  nro_prestamo: string | null;
  nro_operacion: string | null;
  monto: number;
  fecha_pago: string;
  cluster_tramos: string | null;
  compras_otros: string | null;
  observacion: string | null;
  asignacion_actual: string;
  estado_clasificacion: 'VALIDO' | 'PENDIENTE_REVISION' | 'NO_ASIGNADO';
}

export interface ResumenCarteraItem {
  cartera_id: number;
  cartera: string;
  recupero_valido: number;
  pagos_validos: number;
  ticket_promedio: number;
  asesores_con_pago: number;
  pendientes_revision: number;
  monto_pendiente: number;
  no_asignados: number;
  monto_no_asignado: number;
}

export interface RankingAsesorItem {
  posicion: number;
  cartera_id: number;
  cartera: string;
  asesor: string;
  recupero_valido: number;
  pagos_validos: number;
  ticket_promedio: number;
  pendientes_revision: number;
}

export interface EvolucionDiariaItem {
  fecha: string;
  recupero_valido: number;
  pagos_validos: number;
}

export interface RecaudacionDashboardData {
  kpis: {
    recuperoValido: number;
    pagosValidos: number;
    ticketPromedio: number;
    pendientesCantidad: number;
    pendientesMonto: number;
    noAsignadosCantidad: number;
    noAsignadosMonto: number;
    revisadosCantidad: number;
  };
  evolucionDiaria: EvolucionDiariaItem[];
  porCartera: ResumenCarteraItem[];
  rankingAsesores: RankingAsesorItem[];
  detallePagos: PagoRecaudacionRaw[];
}

export interface RecaudacionFilters {
  anio: number;
  mes: number;
  carteraId: number | '';
  estadoFiltro: 'TODOS' | 'VALIDOS' | 'PENDIENTES' | 'REVISADOS' | 'NO_ASIGNADOS';
  search: string;
}