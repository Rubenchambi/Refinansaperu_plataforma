<script setup lang="ts">
import { ref } from 'vue';
import {
  ArrowDownTrayIcon,
  ChevronDownIcon,
  TableCellsIcon,
  PhoneArrowUpRightIcon,
  SpeakerWaveIcon,
} from '@heroicons/vue/24/outline';
import type { ExportFormato } from '../types/score-telefono.types';

defineProps<{
  isExporting: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  (e: 'selectFormat', formato: ExportFormato): void;
}>();

const isOpen = ref(false);

const choose = (formato: ExportFormato) => {
  isOpen.value = false;
  emit('selectFormat', formato);
};
</script>

<template>
  <div class="relative inline-block text-left">
    <button
      type="button"
      :disabled="disabled || isExporting"
      @click="isOpen = !isOpen"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pastel-mint text-pastel-mintText hover:bg-emerald-200/70 text-sm font-semibold transition disabled:opacity-50"
    >
      <ArrowDownTrayIcon class="w-4 h-4" />
      <span>{{ isExporting ? 'Generando archivo...' : 'Descargar Base' }}</span>
      <ChevronDownIcon class="w-4 h-4" />
    </button>

    <div
      v-if="isOpen"
      @mouseleave="isOpen = false"
      class="origin-top-right absolute right-0 mt-2 w-80 rounded-2xl shadow-xl bg-white border border-slate-100 ring-1 ring-black/5 z-30 p-2 space-y-1"
    >
      <!-- Opción 1: Excel Analítico -->
      <button
        @click="choose('xlsx')"
        class="w-full text-left px-3 py-2.5 rounded-xl hover:bg-pastel-sky/40 flex items-start gap-3 transition"
      >
        <TableCellsIcon class="w-5 h-5 text-pastel-skyText shrink-0 mt-0.5" />
        <div>
          <p class="text-xs font-bold text-brand-navy">Excel Analítico Completo (.xlsx)</p>
          <p class="text-[11px] text-slate-500">Todas las columnas con DNI y teléfono en texto</p>
        </div>
      </button>

      <div class="border-t border-slate-100 my-1"></div>
      <p class="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Formato Predictivo (telefono|cliente_id|cartera_id)
      </p>

      <button
        @click="choose('predictivo_txt')"
        class="w-full text-left px-3 py-2 rounded-xl hover:bg-pastel-lavender/40 flex items-center gap-3 transition"
      >
        <PhoneArrowUpRightIcon class="w-4 h-4 text-pastel-lavenderText shrink-0" />
        <div>
          <p class="text-xs font-semibold text-brand-navy">Predictivo en TXT (.txt)</p>
          <p class="text-[11px] text-slate-500">Delimitado por pipe (|) listo para discador</p>
        </div>
      </button>

      <button
        @click="choose('predictivo_csv')"
        class="w-full text-left px-3 py-2 rounded-xl hover:bg-pastel-lavender/40 flex items-center gap-3 transition"
      >
        <PhoneArrowUpRightIcon class="w-4 h-4 text-pastel-lavenderText shrink-0" />
        <div>
          <p class="text-xs font-semibold text-brand-navy">Predictivo en CSV (.csv)</p>
          <p class="text-[11px] text-slate-500">Delimitado por pipe (|) con cabecera</p>
        </div>
      </button>

      <div class="border-t border-slate-100 my-1"></div>
      <p class="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Formato IVR (cliente_id, 51+telefono)
      </p>

      <button
        @click="choose('ivr_csv')"
        class="w-full text-left px-3 py-2 rounded-xl hover:bg-pastel-peach/40 flex items-center gap-3 transition"
      >
        <SpeakerWaveIcon class="w-4 h-4 text-pastel-peachText shrink-0" />
        <div>
          <p class="text-xs font-semibold text-brand-navy">IVR en CSV (.csv)</p>
          <p class="text-[11px] text-slate-500">Separado por coma (,) con prefijo 51</p>
        </div>
      </button>

      <button
        @click="choose('ivr_xlsx')"
        class="w-full text-left px-3 py-2 rounded-xl hover:bg-pastel-peach/40 flex items-center gap-3 transition"
      >
        <SpeakerWaveIcon class="w-4 h-4 text-pastel-peachText shrink-0" />
        <div>
          <p class="text-xs font-semibold text-brand-navy">IVR en Excel (.xlsx)</p>
          <p class="text-[11px] text-slate-500">2 columnas en texto con prefijo 51</p>
        </div>
      </button>
    </div>
  </div>
</template>