<script setup lang="ts">
import { computed } from 'vue';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'vue-chartjs';
import type { EvolucionDiariaItem, ResumenCarteraItem } from '../types/recaudacion.types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const props = defineProps<{
  evolucionDiaria: EvolucionDiariaItem[];
  porCartera: ResumenCarteraItem[];
}>();

const lineData = computed(() => ({
  labels: props.evolucionDiaria.map((d) => d.fecha.slice(5)), // MM-DD
  datasets: [
    {
      label: 'Recupero Válido (S/)',
      data: props.evolucionDiaria.map((d) => d.recupero_valido),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.14)',
      fill: true,
      tension: 0.35,
      pointRadius: 4,
    },
  ],
}));

const barData = computed(() => ({
  labels: props.porCartera.map((c) => c.cartera),
  datasets: [
    {
      label: 'Recupero Válido (S/)',
      data: props.porCartera.map((c) => c.recupero_valido),
      backgroundColor: '#7dd3fc',
      borderRadius: 8,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
};
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
    <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/70 p-5">
      <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
        Evolución Diaria de Recupero Válido (Fecha de Pago)
      </h4>
      <div class="h-64">
        <Line :data="lineData" :options="chartOptions" />
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200/70 p-5">
      <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
        Recupero por Cartera (S/)
      </h4>
      <div class="h-64">
        <Bar :data="barData" :options="chartOptions" />
      </div>
    </div>
  </div>
</template>