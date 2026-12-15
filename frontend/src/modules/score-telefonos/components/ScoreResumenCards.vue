<script setup lang="ts">
import {
  UsersIcon,
  FireIcon,
  ClockIcon,
  ShieldExclamationIcon,
} from '@heroicons/vue/24/outline';
import type { ScoreContactoResumen } from '../types/score-telefono.types';

defineProps<{
  resumen: ScoreContactoResumen;
}>();
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
    <!-- Card 1: Cobertura Clientes vs Teléfonos -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-4 shadow-xs">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Universo Filtrado
          </p>
          <p class="text-2xl font-bold text-brand-navy mt-1">
            {{ resumen.telefonosTotales.toLocaleString() }}
            <span class="text-xs font-normal text-slate-500">teléfonos</span>
          </p>
          <p class="text-xs text-pastel-skyText font-medium mt-1">
            {{ resumen.clientesUnicos.toLocaleString() }} clientes (DNIs únicos)
          </p>
        </div>
        <div class="p-2.5 rounded-xl bg-pastel-sky text-pastel-skyText">
          <UsersIcon class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- Card 2: Distribución por Prioridad -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-4 shadow-xs">
      <div class="flex items-start justify-between">
        <div class="w-full pr-2">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Calidad por Prioridad
          </p>
          <div class="flex items-center gap-2 mt-2 text-xs font-semibold">
            <span class="px-2 py-0.5 rounded-md bg-pastel-mint text-pastel-mintText">
              ALTA: {{ resumen.porPrioridad.alta.toLocaleString() }}
            </span>
            <span class="px-2 py-0.5 rounded-md bg-pastel-peach text-pastel-peachText">
              MEDIA: {{ resumen.porPrioridad.media.toLocaleString() }}
            </span>
            <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
              BAJA: {{ resumen.porPrioridad.baja.toLocaleString() }}
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1.5">
            Actualizado: {{ resumen.ultimaActualizacion || 'N/D' }}
          </p>
        </div>
        <div class="p-2.5 rounded-xl bg-pastel-mint text-pastel-mintText shrink-0">
          <FireIcon class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- Card 3: Mejor Franja Horaria -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-4 shadow-xs">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Franja Horaria Óptima
          </p>
          <p class="text-2xl font-bold text-brand-navy mt-1">
            {{ resumen.mejorFranjaHoraria?.rango || 'Sin datos' }}
          </p>
          <p class="text-xs text-pastel-lavenderText font-medium mt-1">
            <template v-if="resumen.mejorFranjaHoraria">
              Concentra el {{ resumen.mejorFranjaHoraria.porcentaje }}% ({{
                resumen.mejorFranjaHoraria.cantidad.toLocaleString()
              }} reg.)
            </template>
            <template v-else>Sin contacto histórico</template>
          </p>
        </div>
        <div class="p-2.5 rounded-xl bg-pastel-lavender text-pastel-lavenderText">
          <ClockIcon class="w-5 h-5" />
        </div>
      </div>
    </div>

    <!-- Card 4: Higiene de Base / Alertas -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-4 shadow-xs">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Alertas de Limpieza
          </p>
          <div class="grid grid-cols-2 gap-x-3 gap-y-1 mt-1.5 text-xs">
            <span class="text-pastel-roseText font-medium">
              Retirados: <b>{{ resumen.alertasHigiene.retiradosAsignacion }}</b>
            </span>
            <span class="text-pastel-roseText font-medium">
              Lista Negra: <b>{{ resumen.alertasHigiene.enListaNegra }}</b>
            </span>
            <span class="text-pastel-peachText font-medium">
              Equivocados: <b>{{ resumen.alertasHigiene.equivocados }}</b>
            </span>
            <span class="text-slate-600 font-medium">
              Fallecidos: <b>{{ resumen.alertasHigiene.fallecidos }}</b>
            </span>
          </div>
        </div>
        <div class="p-2.5 rounded-xl bg-pastel-rose text-pastel-roseText">
          <ShieldExclamationIcon class="w-5 h-5" />
        </div>
      </div>
    </div>
  </div>
</template>