<script setup lang="ts">
import { onMounted } from 'vue';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ExclamationTriangleIcon,
  CheckBadgeIcon,
} from '@heroicons/vue/24/outline';
import { useScoreTelefonos } from '../composables/useScoreTelefonos';
import ScoreExportDropdown from './ScoreExportDropdown.vue';
import ScoreResumenCards from './ScoreResumenCards.vue';

const {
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
} = useScoreTelefonos();

const applyFilters = () => {
  filters.page = 1;
  fetchAllContactoData();
};

const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > meta.totalPages) return;
  filters.page = newPage;
  fetchTablaOnly();
};

onMounted(loadCarteras);
</script>

<template>
  <div class="space-y-6">
    <!-- Apreciaciones rápidas para el supervisor -->
    <ScoreResumenCards v-if="resumen" :resumen="resumen" />

    <!-- Panel de Filtros y Segmentación para CRM -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-brand-navy font-bold text-sm">
          <FunnelIcon class="w-4 h-4 text-pastel-skyText" />
          <span>Segmentación y Filtros de Campaña</span>
        </div>

        <ScoreExportDropdown
          :is-exporting="isExporting"
          :disabled="filters.carteraId === '' || meta.total === 0"
          @select-format="exportBase"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <!-- Cartera -->
        <div class="xl:col-span-2">
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Cartera</label>
          <select
            v-model="filters.carteraId"
            @change="applyFilters"
            :disabled="isLoadingCarteras"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white font-medium"
          >
            <option v-if="carteras.length === 0" value="">Sin carteras asignadas</option>
            <option v-for="c in carteras" :key="c.cartera_id" :value="c.cartera_id">
              {{ c.cartera_id }} - {{ c.cartera }} ({{ c.total_registros.toLocaleString() }})
            </option>
          </select>
        </div>

        <!-- Buscador DNI o Teléfono -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">DNI o Teléfono</label>
          <div class="relative">
            <MagnifyingGlassIcon class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="filters.search"
              @keyup.enter="applyFilters"
              type="text"
              placeholder="Ej. 80684193"
              class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <!-- Top Ranking por Cliente -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Top Ranking DNI</label>
          <select
            v-model="filters.maxRanking"
            @change="applyFilters"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">Todos los rankings</option>
            <option :value="1">Solo Top 1 (Mejor telf.)</option>
            <option :value="2">Top 1 al 2</option>
            <option :value="3">Top 1 al 3</option>
          </select>
        </div>

        <!-- Prioridad -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Prioridad Score</label>
          <select
            v-model="filters.prioridad"
            @change="applyFilters"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="">Todas</option>
            <option value="ALTA">ALTA</option>
            <option value="MEDIA">MEDIA</option>
            <option value="BAJA">BAJA</option>
          </select>
        </div>

        <!-- Gestión Mes Actual -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Gestión Mes Actual</label>
          <select
            v-model="filters.gestionEstado"
            @change="applyFilters"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="TODOS">Todos</option>
            <option value="SIN_GESTION">Sin Gestión (SG)</option>
            <option value="GESTIONADOS">Ya Gestionados</option>
            <option value="CON_CE">Con Contacto Efectivo (CE)</option>
            <option value="CON_PAGOS">Con Pagos (n_pagos > 0)</option>
          </select>
        </div>
      </div>

      <!-- Fila secundaria: Periodo Asignación, Franja Horaria y Switch Higiene -->
      <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-1.5 text-xs text-slate-600">
            <span class="font-semibold">Asignación:</span>
            <select
              v-model.number="filters.mesAsignacion"
              @change="applyFilters"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option v-for="m in 12" :key="m" :value="m">Mes {{ m }}</option>
            </select>
            <input
              v-model.number="filters.anioAsignacion"
              @change="applyFilters"
              type="number"
              class="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>

          <select
            v-model="filters.rangoHora"
            @change="applyFilters"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
          >
            <option value="">Todas las franjas horarias</option>
            <option value="[08 a 10]">[08 a 10]</option>
            <option value="[10 a 12]">[10 a 12]</option>
            <option value="[12 a 14]">[12 a 14]</option>
            <option value="[14 a 16]">[14 a 16]</option>
            <option value="[16 a 18]">[16 a 18]</option>
            <option value="[18 a 20]">[18 a 20]</option>
          </select>

          <label class="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-slate-700 bg-pastel-mint/40 px-3 py-1.5 rounded-lg">
            <input
              v-model="filters.soloContactables"
              @change="applyFilters"
              type="checkbox"
              class="rounded text-brand-primary focus:ring-brand-primary"
            />
            <span>Solo base limpia (excluir retirados, lista negra, fallecidos)</span>
          </label>
        </div>

        <button
          @click="applyFilters"
          class="px-4 py-1.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-semibold transition"
        >
          Aplicar Filtros
        </button>
      </div>
    </div>

    <!-- Tabla de Resultados -->
    <div class="bg-white rounded-2xl border border-slate-200/70 overflow-hidden shadow-xs">
      <div v-if="isLoadingData" class="p-10 text-center text-sm text-slate-400">
        Consultando score en SQL Server...
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/70">
              <th class="py-3 px-3">Rank</th>
              <th class="py-3 px-3">Documento / Deuda</th>
              <th class="py-3 px-3">Teléfono</th>
              <th class="py-3 px-3">Score & Regla</th>
              <th class="py-3 px-3">Franja / Historial</th>
              <th class="py-3 px-3">Estado Asig. / Alertas</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            <tr
              v-for="(row, idx) in items"
              :key="`${row.nro_documento}-${row.telefono}-${idx}`"
              class="hover:bg-pastel-sky/20 transition-colors"
            >
              <!-- Ranking -->
              <td class="py-3 px-3">
                <span
                  class="inline-flex items-center justify-center w-7 h-7 rounded-lg font-bold"
                  :class="
                    row.RankingContacto === 1
                      ? 'bg-pastel-mint text-pastel-mintText'
                      : 'bg-slate-100 text-slate-600'
                  "
                >
                  #{{ row.RankingContacto }}
                </span>
              </td>

              <!-- DNI y Capital -->
              <td class="py-3 px-3">
                <p class="font-mono font-bold text-brand-navy">{{ row.nro_documento }}</p>
                <p class="text-[11px] text-slate-500">
                  Cap: S/ {{ Number(row.capital_deuda).toLocaleString('es-PE', { minimumFractionDigits: 2 }) }}
                </p>
              </td>

              <!-- Teléfono -->
              <td class="py-3 px-3 font-mono font-bold text-sm text-slate-800">
                {{ row.telefono }}
              </td>

              <!-- Score y Regla -->
              <td class="py-3 px-3 max-w-xs">
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-brand-navy">{{ row.ScoreBase }}</span>
                  <span
                    class="px-2 py-0.5 rounded-md text-[10px] font-bold"
                    :class="{
                      'bg-pastel-mint text-pastel-mintText': row.prioridad_score === 'ALTA',
                      'bg-pastel-peach text-pastel-peachText': row.prioridad_score === 'MEDIA',
                      'bg-slate-100 text-slate-600': row.prioridad_score === 'BAJA',
                    }"
                  >
                    {{ row.prioridad_score }}
                  </span>
                  <span class="text-[10px] text-slate-400">{{ row.rango_score }}</span>
                </div>
                <p class="text-[11px] text-slate-500 truncate mt-0.5" :title="row.observacion_regla">
                  {{ row.observacion_regla }}
                </p>
              </td>

              <!-- Franja Horaria y Métricas -->
              <td class="py-3 px-3">
                <span class="px-2 py-0.5 rounded-md bg-pastel-lavender text-pastel-lavenderText font-semibold">
                  {{ row.rango_hora_contacto || '[0]' }}
                </span>
                <p class="text-[11px] text-slate-500 mt-1">
                  Intentos: <b>{{ row.intentos }}</b> • CE: <b>{{ row.tiene_ce }}</b> • Pagos: <b>{{ row.n_pagos }}</b>
                </p>
              </td>

              <!-- Estado Asignación y Alertas -->
              <td class="py-3 px-3">
                <div class="flex flex-wrap gap-1">
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    :class="
                      row.estado_asig?.startsWith('RETIRADOS')
                        ? 'bg-pastel-rose text-pastel-roseText'
                        : 'bg-pastel-sky text-pastel-skyText'
                    "
                  >
                    {{ row.estado_asig || 'SIN ASIG.' }}
                  </span>

                  <span
                    v-if="row.list_black !== 'No esta en la lista negra'"
                    class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-rose text-pastel-roseText"
                  >
                    <ExclamationTriangleIcon class="w-3 h-3" /> Lista Negra
                  </span>

                  <span
                    v-if="row.q_fallecido > 0"
                    class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-200 text-rose-900"
                  >
                    Fallecido ({{ row.q_fallecido }})
                  </span>

                  <span
                    v-if="row.q_equivocado > 0"
                    class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-peach text-pastel-peachText"
                  >
                    Equivocado ({{ row.q_equivocado }})
                  </span>

                  <span
                    v-if="row.gestion_mes_actual === 'SIN GESTION'"
                    class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700"
                  >
                    <CheckBadgeIcon class="w-3 h-3" /> Sin gestión mes
                  </span>
                </div>
              </td>
            </tr>

            <tr v-if="items.length === 0">
              <td colspan="6" class="py-10 text-center text-sm text-slate-400">
                No se encontraron teléfonos con los filtros seleccionados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
        <span>Mostrando {{ items.length }} de {{ meta.total.toLocaleString() }} teléfonos</span>
        <div class="flex items-center gap-2">
          <button
            @click="changePage(meta.page - 1)"
            :disabled="meta.page <= 1"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
          >
            Anterior
          </button>
          <span class="font-semibold text-slate-700">
            Página {{ meta.page }} de {{ meta.totalPages }}
          </span>
          <button
            @click="changePage(meta.page + 1)"
            :disabled="meta.page >= meta.totalPages"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  </div>
</template>


