import { httpClient } from '../../../core/api/httpClient';
import type { RecaudacionDashboardData, RecaudacionFilters } from '../types/recaudacion.types';

function buildParams(filters: RecaudacionFilters) {
  return {
    anio: filters.anio,
    mes: filters.mes,
    estadoFiltro: filters.estadoFiltro,
    ...(filters.carteraId !== '' && { carteraId: Number(filters.carteraId) }),
    ...(filters.search.trim() && { search: filters.search.trim() }),
  };
}

export const recaudacionService = {
  async getDashboard(filters: RecaudacionFilters): Promise<RecaudacionDashboardData> {
    const { data } = await httpClient.get<{ ok: boolean; data: RecaudacionDashboardData }>(
      '/recaudacion/dashboard',
      { params: buildParams(filters) }
    );
    return data.data;
  },

  async downloadExcel(filters: RecaudacionFilters): Promise<void> {
    const response = await httpClient.get('/recaudacion/export/excel', {
      params: buildParams(filters),
      responseType: 'blob',
    });

    const disposition = response.headers['content-disposition'] as string | undefined;
    const match = disposition?.match(/filename="(.+)"/);
    const filename = match ? match[1] : `INFORME_RECAUDACION_${filters.anio}_${filters.mes}.xlsx`;

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};