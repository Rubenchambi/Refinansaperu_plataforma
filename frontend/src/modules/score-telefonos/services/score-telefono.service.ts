import { httpClient } from '../../../core/api/httpClient';
import type {
  CarteraOption,
  ExportFormato,
  PaginatedScoreContacto,
  ScoreContactoFilters,
  ScoreContactoResumen,
} from '../types/score-telefono.types';

function buildCleanParams(filters: ScoreContactoFilters, includePagination = true) {
  const params: Record<string, string | number | boolean> = {
    carteraId: Number(filters.carteraId),
    mesAsignacion: filters.mesAsignacion,
    anioAsignacion: filters.anioAsignacion,
    gestionEstado: filters.gestionEstado,
    soloContactables: filters.soloContactables,
  };

  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.maxRanking !== '') params.maxRanking = Number(filters.maxRanking);
  if (filters.prioridad) params.prioridad = filters.prioridad;
  if (filters.rangoHora) params.rangoHora = filters.rangoHora;

  if (includePagination) {
    params.page = filters.page;
    params.limit = filters.limit;
  }

  return params;
}

export const scoreTelefonoService = {
  async getCarteras(): Promise<CarteraOption[]> {
    const { data } = await httpClient.get<{ ok: boolean; data: CarteraOption[] }>(
      '/score-telefonos/carteras'
    );
    return data.data;
  },

  async getContacto(filters: ScoreContactoFilters): Promise<PaginatedScoreContacto> {
    const { data } = await httpClient.get<{ ok: boolean; data: PaginatedScoreContacto }>(
      '/score-telefonos/contacto',
      { params: buildCleanParams(filters, true) }
    );
    return data.data;
  },

  async getContactoResumen(filters: ScoreContactoFilters): Promise<ScoreContactoResumen> {
    const { data } = await httpClient.get<{ ok: boolean; data: ScoreContactoResumen }>(
      '/score-telefonos/contacto/resumen',
      { params: buildCleanParams(filters, false) }
    );
    return data.data;
  },

  async downloadExport(filters: ScoreContactoFilters, formato: ExportFormato): Promise<void> {
    const response = await httpClient.get('/score-telefonos/contacto/export', {
      params: {
        ...buildCleanParams(filters, false),
        formato,
      },
      responseType: 'blob',
    });

    const disposition = response.headers['content-disposition'] as string | undefined;
    const match = disposition?.match(/filename="(.+)"/);
    const filename = match ? match[1] : `SCORE_CONTACTO.${formato.includes('xlsx') ? 'xlsx' : 'csv'}`;

    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};