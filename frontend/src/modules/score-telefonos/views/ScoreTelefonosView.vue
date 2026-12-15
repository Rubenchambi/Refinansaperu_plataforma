<script setup lang="ts">
import { ref } from 'vue';
import { PhoneIcon, PhoneXMarkIcon } from '@heroicons/vue/24/outline';
import ScoreContactoTab from '../components/ScoreContactoTab.vue';

const activeTab = ref<'contacto' | 'no-contacto'>('contacto');
</script>

<template>
  <div class="space-y-6">
    <!-- Cabecera y Selector de Tabs -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-2 inline-flex gap-2">
      <button
        @click="activeTab = 'contacto'"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition"
        :class="
          activeTab === 'contacto'
            ? 'bg-pastel-sky text-pastel-skyText shadow-xs'
            : 'text-slate-500 hover:bg-slate-50'
        "
      >
        <PhoneIcon class="w-4 h-4" />
        <span>Score Teléfonos Contacto</span>
      </button>

      <button
        @click="activeTab = 'no-contacto'"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition"
        :class="
          activeTab === 'no-contacto'
            ? 'bg-pastel-peach text-pastel-peachText shadow-xs'
            : 'text-slate-500 hover:bg-slate-50'
        "
      >
        <PhoneXMarkIcon class="w-4 h-4" />
        <span>Score Teléfonos No Contacto</span>
      </button>
    </div>

    <!-- Contenido Tab 1 -->
    <ScoreContactoTab v-if="activeTab === 'contacto'" />

    <!-- Contenido Tab 2 (Listo para conectar su tabla SQL en Etapa 4) -->
    <div
      v-else
      class="bg-white rounded-2xl border border-slate-200/70 p-10 text-center space-y-2"
    >
      <p class="text-base font-bold text-brand-navy">Módulo Score de No Contacto</p>
      <p class="text-sm text-slate-500">
        Pásame la consulta SQL de <code>score_telefonos_no_contacto</code> cuando quieras conectarlo aquí.
      </p>
    </div>
  </div>
</template>