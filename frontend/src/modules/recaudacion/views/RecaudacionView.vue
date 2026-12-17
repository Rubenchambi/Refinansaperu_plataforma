<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import Swal from 'sweetalert2';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  ChartBarIcon,
  TrophyIcon,
  BuildingOffice2Icon,
  ClipboardDocumentCheckIcon,
  ArrowDownTrayIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
} from '@heroicons/vue/24/outline';
import { recaudacionService } from '../services/recaudacion.service';
import RecaudacionCharts from '../components/RecaudacionCharts.vue';
import type {
  RankingAsesorItem,
  RecaudacionDashboardData,
  RecaudacionFilters,
} from '../types/recaudacion.types';

const now = new Date();
const activeTab = ref<'resumen' | 'ranking' | 'carteras' | 'control'>('resumen');
const isLoading = ref(false);
const isExportingExcel = ref(false);
const isExportingPdf = ref(false);
const dashboardCaptureRef = ref<HTMLElement | null>(null);

const data = ref<RecaudacionDashboardData | null>(null);

const filters = reactive<RecaudacionFilters>({
  anio: now.getFullYear(),
  mes: now.getMonth() + 1,
  carteraId: '',
  estadoFiltro: 'TODOS',
  search: '',
});

const carterasCatalogo = [
  { id: 4, nombre: '4 - Derrama Magisterial' },
  { id: 16, nombre: '16 - Convenio / Efectiva Judicial' },
  { id: 18, nombre: '18 - Pichincha Castigo' },
  { id: 19, nombre: '19 - Pichincha Carsa' },
  { id: 22, nombre: '22 - Financiera Confianza' },
  { id: 29, nombre: '29 - Hipotecario / Administrada' },
  { id: 30, nombre: '30 - Efectiva Xperto' },
  { id: 36, nombre: '36 - Caja Metropolitana' },
];

const formatMoney = (val: number) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const fetchDashboard = async () => {
  isLoading.value = true;
  try {
    data.value = await recaudacionService.getDashboard(filters);
  } catch (err: any) {
    await Swal.fire({
      icon: 'error',
      title: 'Error al consultar recaudación',
      text: err.response?.data?.message || 'No se pudo obtener datos de SQL Server',
    });
  } finally {
    isLoading.value = false;
  }
};

// Agrupar ranking por cartera para bloques independientes (PARTITION BY cartera_id)
const rankingAgrupadoPorCartera = computed(() => {
  if (!data.value) return [];
  const map = new Map<number, { cartera_id: number; cartera: string; asesores: RankingAsesorItem[] }>();
  for (const r of data.value.rankingAsesores) {
    if (!map.has(r.cartera_id)) {
      map.set(r.cartera_id, { cartera_id: r.cartera_id, cartera: r.cartera, asesores: [] });
    }
    map.get(r.cartera_id)!.asesores.push(r);
  }
  return Array.from(map.values());
});

const handleExportExcel = async () => {
  isExportingExcel.value = true;
  try {
    await recaudacionService.downloadExcel(filters);
  } catch {
    await Swal.fire('Error', 'No se pudo generar el Excel ejecutivo', 'error');
  } finally {
    isExportingExcel.value = false;
  }
};

const handleExportPdf = async () => {
  if (!dashboardCaptureRef.value) return;
  isExportingPdf.value = true;
  try {
    const canvas = await html2canvas(dashboardCaptureRef.value, {
      scale: 2,
      backgroundColor: '#f8fafc',
      useCORS: true,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const ratio = Math.min(pageWidth / canvas.width, (pageHeight - 16) / canvas.height);

    pdf.setFontSize(12);
    pdf.text(
      `Refinansa Perú - Control de Recaudación (${filters.anio}-${String(filters.mes).padStart(2, '0')})`,
      10,
      10
    );
    pdf.addImage(imgData, 'PNG', 10, 14, canvas.width * ratio - 10, canvas.height * ratio);
    pdf.save(`DASHBOARD_RECAUDACION_${filters.anio}_${String(filters.mes).padStart(2, '0')}.pdf`);
  } catch {
    await Swal.fire('Error', 'No se pudo generar el PDF del dashboard', 'error');
  } finally {
    isExportingPdf.value = false;
  }
};

onMounted(fetchDashboard);
</script>

<template>
  <div class="space-y-6">
    <!-- Barra superior de Tabs + Exportaciones -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="bg-white rounded-2xl border border-slate-200/70 p-1.5 inline-flex flex-wrap gap-1.5">
        <button
          @click="activeTab = 'resumen'"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          :class="activeTab === 'resumen' ? 'bg-pastel-sky text-pastel-skyText' : 'text-slate-500 hover:bg-slate-50'"
        >
          <ChartBarIcon class="w-4 h-4" />
          <span>Resumen General</span>
        </button>

        <button
          @click="activeTab = 'ranking'"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          :class="activeTab === 'ranking' ? 'bg-pastel-mint text-pastel-mintText' : 'text-slate-500 hover:bg-slate-50'"
        >
          <TrophyIcon class="w-4 h-4" />
          <span>Ranking Asesores</span>
        </button>

        <button
          @click="activeTab = 'carteras'"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          :class="activeTab === 'carteras' ? 'bg-pastel-lavender text-pastel-lavenderText' : 'text-slate-500 hover:bg-slate-50'"
        >
          <BuildingOffice2Icon class="w-4 h-4" />
          <span>Análisis por Cartera</span>
        </button>

        <button
          @click="activeTab = 'control'"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          :class="activeTab === 'control' ? 'bg-pastel-peach text-pastel-peachText' : 'text-slate-500 hover:bg-slate-50'"
        >
          <ClipboardDocumentCheckIcon class="w-4 h-4" />
          <span>Control de Pagos</span>
        </button>
      </div>

      <!-- Botones de Exportación Excel y PDF -->
      <div class="flex items-center gap-2.5">
        <button
          @click="handleExportExcel"
          :disabled="isExportingExcel || isLoading"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pastel-mint text-pastel-mintText hover:bg-emerald-200/70 text-xs font-bold transition disabled:opacity-50"
        >
          <ArrowDownTrayIcon class="w-4 h-4" />
          <span>{{ isExportingExcel ? 'Generando Excel...' : 'Exportar Excel' }}</span>
        </button>

        <button
          @click="handleExportPdf"
          :disabled="isExportingPdf || isLoading"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pastel-rose text-pastel-roseText hover:bg-rose-200/70 text-xs font-bold transition disabled:opacity-50"
        >
          <DocumentTextIcon class="w-4 h-4" />
          <span>{{ isExportingPdf ? 'Generando PDF...' : 'Exportar PDF' }}</span>
        </button>
      </div>
    </div>

    <!-- Filtros Globales -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-4 flex flex-wrap items-end gap-4">
      <div>
        <label class="block text-[11px] font-semibold text-slate-500 mb-1">Año Pago</label>
        <input
          v-model.number="filters.anio"
          @change="fetchDashboard"
          type="number"
          class="w-24 px-3 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>

      <div>
        <label class="block text-[11px] font-semibold text-slate-500 mb-1">Mes Recupero</label>
        <select
          v-model.number="filters.mes"
          @change="fetchDashboard"
          class="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option v-for="m in 12" :key="m" :value="m">Mes {{ m }}</option>
        </select>
      </div>

      <div class="min-w-[240px]">
        <label class="block text-[11px] font-semibold text-slate-500 mb-1">Cartera</label>
        <select
          v-model="filters.carteraId"
          @change="fetchDashboard"
          class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">Todas mis carteras permitidas</option>
          <option v-for="c in carterasCatalogo" :key="c.id" :value="c.id">
            {{ c.nombre }}
          </option>
        </select>
      </div>

      <button
        @click="fetchDashboard"
        class="px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-semibold transition"
      >
        Actualizar Dashboard
      </button>
    </div>

    <div v-if="isLoading" class="bg-white rounded-2xl p-12 text-center text-sm text-slate-400">
      Calculando recupero y rankings desde SQL Server...
    </div>

    <!-- Área Capturable para PDF -->
    <div v-else-if="data" ref="dashboardCaptureRef" class="space-y-6">
      <!-- KPI Cards (Siempre visibles arriba para contexto ejecutivo) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200/70 p-4">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recupero Válido</p>
          <p class="text-2xl font-bold text-pastel-mintText mt-1">
            {{ formatMoney(data.kpis.recuperoValido) }}
          </p>
          <p class="text-xs text-slate-500 mt-1">
            {{ data.kpis.pagosValidos }} pagos válidos (incl. {{ data.kpis.revisadosCantidad }} revisados)
          </p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/70 p-4">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Ticket Promedio</p>
          <p class="text-2xl font-bold text-brand-navy mt-1">
            {{ formatMoney(data.kpis.ticketPromedio) }}
          </p>
          <p class="text-xs text-pastel-skyText font-medium mt-1">
            Sobre pagos asignados y elegibles
          </p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/70 p-4">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pendientes Revisión</p>
          <p class="text-2xl font-bold text-pastel-peachText mt-1">
            {{ data.kpis.pendientesCantidad }} <span class="text-xs font-normal">pagos</span>
          </p>
          <p class="text-xs text-slate-500 mt-1">
            Monto retenido: <b>{{ formatMoney(data.kpis.pendientesMonto) }}</b>
          </p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/70 p-4">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">No Asignados (Auditar)</p>
          <p class="text-2xl font-bold text-pastel-roseText mt-1">
            {{ data.kpis.noAsignadosCantidad }} <span class="text-xs font-normal">reg.</span>
          </p>
          <p class="text-xs text-slate-500 mt-1">
            Excluidos: <b>{{ formatMoney(data.kpis.noAsignadosMonto) }}</b>
          </p>
        </div>
      </div>

      <!-- TAB 1: RESUMEN GENERAL -->
      <div v-if="activeTab === 'resumen'" class="space-y-6">
        <RecaudacionCharts
          :evolucion-diaria="data.evolucionDiaria"
          :por-cartera="data.porCartera"
        />

        <!-- Top 3 Asesores por cada Cartera -->
        <div class="bg-white rounded-2xl border border-slate-200/70 p-5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Líderes de Recupero por Cartera (Top 3)
          </h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-slate-400 uppercase text-[11px]">
                  <th class="py-2.5 px-3">Cartera</th>
                  <th class="py-2.5 px-3">Puesto</th>
                  <th class="py-2.5 px-3">Asesor</th>
                  <th class="py-2.5 px-3">Pagos</th>
                  <th class="py-2.5 px-3">Ticket Prom.</th>
                  <th class="py-2.5 px-3 text-right">Recupero Válido</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="r in data.rankingAsesores.filter((x) => x.posicion <= 3)"
                  :key="`${r.cartera_id}-${r.asesor}`"
                >
                  <td class="py-2.5 px-3 font-semibold text-slate-700">{{ r.cartera }}</td>
                  <td class="py-2.5 px-3">
                    <span class="px-2 py-0.5 rounded-md bg-pastel-mint text-pastel-mintText font-bold">
                      #{{ r.posicion }}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 font-semibold text-brand-navy">{{ r.asesor }}</td>
                  <td class="py-2.5 px-3">{{ r.pagos_validos }}</td>
                  <td class="py-2.5 px-3">{{ formatMoney(r.ticket_promedio) }}</td>
                  <td class="py-2.5 px-3 text-right font-bold text-pastel-mintText">
                    {{ formatMoney(r.recupero_valido) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 2: RANKING DE ASESORES (Bloques separados por Cartera) -->
      <div v-if="activeTab === 'ranking'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div
          v-for="bloque in rankingAgrupadoPorCartera"
          :key="bloque.cartera_id"
          class="bg-white rounded-2xl border border-slate-200/70 overflow-hidden"
        >
          <div class="px-5 py-3.5 bg-pastel-sky/40 border-b border-slate-100 flex justify-between items-center">
            <h4 class="text-sm font-bold text-brand-navy">{{ bloque.cartera }}</h4>
            <span class="text-[11px] font-semibold text-pastel-skyText">
              {{ bloque.asesores.length }} asesores
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-slate-100 text-[11px] text-slate-400 uppercase">
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Asesor</th>
                  <th class="py-2.5 px-3">Pagos</th>
                  <th class="py-2.5 px-3">Ticket</th>
                  <th class="py-2.5 px-3 text-right">Recupero</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="a in bloque.asesores" :key="a.asesor" class="hover:bg-slate-50/70">
                  <td class="py-2.5 px-3 font-bold text-slate-500">#{{ a.posicion }}</td>
                  <td class="py-2.5 px-3 font-medium text-brand-navy">{{ a.asesor }}</td>
                  <td class="py-2.5 px-3">{{ a.pagos_validos }}</td>
                  <td class="py-2.5 px-3">{{ formatMoney(a.ticket_promedio) }}</td>
                  <td class="py-2.5 px-3 text-right font-bold text-pastel-mintText">
                    {{ formatMoney(a.recupero_valido) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 3: ANÁLISIS POR CARTERA -->
      <div v-if="activeTab === 'carteras'" class="bg-white rounded-2xl border border-slate-200/70 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase text-slate-400">
                <th class="py-3.5 px-4">Cartera</th>
                <th class="py-3.5 px-4 text-right">Recupero Válido</th>
                <th class="py-3.5 px-4 text-center">Pagos Válidos</th>
                <th class="py-3.5 px-4 text-right">Ticket Promedio</th>
                <th class="py-3.5 px-4 text-center">Asesores Activos</th>
                <th class="py-3.5 px-4 text-right">Pendientes (revisar_*)</th>
                <th class="py-3.5 px-4 text-right">No Asignados</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="c in data.porCartera" :key="c.cartera_id" class="hover:bg-pastel-sky/20">
                <td class="py-3.5 px-4 font-bold text-brand-navy">
                  {{ c.cartera_id }} - {{ c.cartera }}
                </td>
                <td class="py-3.5 px-4 text-right font-bold text-pastel-mintText">
                  {{ formatMoney(c.recupero_valido) }}
                </td>
                <td class="py-3.5 px-4 text-center font-semibold">{{ c.pagos_validos }}</td>
                <td class="py-3.5 px-4 text-right">{{ formatMoney(c.ticket_promedio) }}</td>
                <td class="py-3.5 px-4 text-center">{{ c.asesores_con_pago }}</td>
                <td class="py-3.5 px-4 text-right text-pastel-peachText font-semibold">
                  {{ c.pendientes_revision }} ({{ formatMoney(c.monto_pendiente) }})
                </td>
                <td class="py-3.5 px-4 text-right text-pastel-roseText font-semibold">
                  {{ c.no_asignados }} ({{ formatMoney(c.monto_no_asignado) }})
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 4: CONTROL DE PAGOS Y OBSERVACIONES -->
      <div v-if="activeTab === 'control'" class="bg-white rounded-2xl border border-slate-200/70 overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="est in [
                { id: 'TODOS', label: 'Todos' },
                { id: 'VALIDOS', label: 'Válidos' },
                { id: 'PENDIENTES', label: 'Pendientes (revisar_*)' },
                { id: 'REVISADOS', label: 'Revisados (revisado_*)' },
                { id: 'NO_ASIGNADOS', label: 'No Asignados' },
              ]"
              :key="est.id"
              @click="filters.estadoFiltro = est.id as any; fetchDashboard()"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold transition"
              :class="
                filters.estadoFiltro === est.id
                  ? 'bg-brand-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              "
            >
              {{ est.label }}
            </button>
          </div>

          <div class="relative w-64">
            <MagnifyingGlassIcon class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="filters.search"
              @keyup.enter="fetchDashboard"
              type="text"
              placeholder="Buscar DNI, asesor, operación..."
              class="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div class="overflow-x-auto max-h-[520px]">
          <table class="w-full text-left text-xs">
            <thead class="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-400">
              <tr>
                <th class="py-3 px-3">Fecha Pago</th>
                <th class="py-3 px-3">Cartera</th>
                <th class="py-3 px-3">Asesor</th>
                <th class="py-3 px-3">Documento / Cuenta</th>
                <th class="py-3 px-3">Operación</th>
                <th class="py-3 px-3 text-right">Monto</th>
                <th class="py-3 px-3">Estado / Observación</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="(p, i) in data.detallePagos"
                :key="`${p.marca_temporal}-${p.nro_documento}-${i}`"
                class="hover:bg-slate-50"
              >
                <td class="py-2.5 px-3 font-mono">{{ p.fecha_pago }}</td>
                <td class="py-2.5 px-3 font-medium text-slate-700">{{ p.cartera }}</td>
                <td class="py-2.5 px-3 font-semibold text-brand-navy">{{ p.asesor }}</td>
                <td class="py-2.5 px-3 font-mono">
                  <span class="font-bold">{{ p.nro_documento }}</span>
                  <span v-if="p.nro_cuenta" class="text-slate-400 block text-[11px]">
                    Cta: {{ p.nro_cuenta }}
                  </span>
                </td>
                <td class="py-2.5 px-3 font-mono text-slate-600">{{ p.nro_operacion || '-' }}</td>
                <td class="py-2.5 px-3 text-right font-bold">{{ formatMoney(p.monto) }}</td>
                <td class="py-2.5 px-3">
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                    :class="{
                      'bg-pastel-mint text-pastel-mintText': p.estado_clasificacion === 'VALIDO',
                      'bg-pastel-peach text-pastel-peachText': p.estado_clasificacion === 'PENDIENTE_REVISION',
                      'bg-pastel-rose text-pastel-roseText': p.estado_clasificacion === 'NO_ASIGNADO',
                    }"
                  >
                    {{
                      p.estado_clasificacion === 'NO_ASIGNADO'
                        ? 'NO ASIGNADO'
                        : p.observacion || 'VÁLIDO'
                    }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>