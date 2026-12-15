import { reactive, ref } from 'vue';
import Swal from 'sweetalert2';
import { scoreTelefonoService } from '../services/score-telefono.service';
import type {
  CarteraOption,
  ExportFormato,
  ScoreContactoFilters,
  ScoreContactoResumen,
  ScoreTelefonoContactoItem,
} from '../types/score-telefono.types';

export function useScoreTelefonos() {
  const now = new Date();

  const carteras = ref<CarteraOption[]>([]);
  const items = ref<ScoreTelefonoContactoItem[]>([]);
  const resumen = ref<ScoreContactoResumen | null>(null);

  const isLoadingCarteras = ref(false);
  const isLoadingData = ref(false);
  const isExporting = ref(false);

  const meta = reactive({
    total: 0,
    page: 1,
    limit: 25,
    totalPages: 1,
  });

  const filters = reactive<ScoreContactoFilters>({
    carteraId: '',
    mesAsignacion: now.getMonth() + 1,
    anioAsignacion: now.getFullYear(),
    search: '',
    maxRanking: '',
    prioridad: '',
    rangoHora: '',
    gestionEstado: 'TODOS',
    soloContactables: false,
    page: 1,
    limit: 25,
  });

  const loadCarteras = async () => {
    isLoadingCarteras.value = true;
    try {
      carteras.value = await scoreTelefonoService.getCarteras();
      if (carteras.value.length > 0 && filters.carteraId === '') {
        filters.carteraId = carteras.value[0].cartera_id;
        await fetchAllContactoData();
      }
    } catch (err: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error al cargar carteras',
        text: err.response?.data?.message || 'No se pudo conectar con SQL Server',
      });
    } finally {
      isLoadingCarteras.value = false;
    }
  };

  const fetchTablaOnly = async () => {
    if (filters.carteraId === '') return;
    isLoadingData.value = true;
    try {
      const paginated = await scoreTelefonoService.getContacto(filters);
      items.value = paginated.items;
      Object.assign(meta, paginated.meta);
    } finally {
      isLoadingData.value = false;
    }
  };

  const fetchAllContactoData = async () => {
    if (filters.carteraId === '') return;
    isLoadingData.value = true;
    try {
      const [paginated, stats] = await Promise.all([
        scoreTelefonoService.getContacto(filters),
        scoreTelefonoService.getContactoResumen(filters),
      ]);
      items.value = paginated.items;
      Object.assign(meta, paginated.meta);
      resumen.value = stats;
    } catch (err: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error al consultar Score',
        text: err.response?.data?.message || 'Ocurrió un error al consultar la base',
      });
    } finally {
      isLoadingData.value = false;
    }
  };

  const exportBase = async (formato: ExportFormato) => {
    if (filters.carteraId === '') return;
    isExporting.value = true;
    try {
      await scoreTelefonoService.downloadExport(filters, formato);
    } catch {
      await Swal.fire({
        icon: 'error',
        title: 'Error en descarga',
        text: 'No se pudo generar el archivo de exportación',
      });
    } finally {
      isExporting.value = false;
    }
  };

  return {
    carteras,
    items,
    resumen,
    meta,
    filters,
    isLoadingCarteras,
    isLoadingData,
    isExporting,
    loadCarteras,
    fetchTablaOnly,
    fetchAllContactoData,
    exportBase,
  };
}