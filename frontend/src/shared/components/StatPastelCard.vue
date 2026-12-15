<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{
  title: string;
  value: number | string;
  subtitle?: string;
  icon: Component;
  variant: 'sky' | 'mint' | 'lavender' | 'peach' | 'rose';
}>();

const variantClasses = {
  sky: 'bg-pastel-sky text-pastel-skyText',
  mint: 'bg-pastel-mint text-pastel-mintText',
  lavender: 'bg-pastel-lavender text-pastel-lavenderText',
  peach: 'bg-pastel-peach text-pastel-peachText',
  rose: 'bg-pastel-rose text-pastel-roseText',
};
</script>

<template>
  <div
    class="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-sm hover:shadow-md transition-shadow flex items-start justify-between"
  >
    <div>
      <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">{{ title }}</p>
      <p class="text-3xl font-bold text-brand-navy mt-2">{{ value }}</p>
      <p v-if="subtitle" class="text-xs text-slate-500 mt-1">{{ subtitle }}</p>
    </div>
    <div class="p-3 rounded-2xl" :class="variantClasses[variant]">
      <component :is="icon" class="w-6 h-6" />
    </div>
  </div>
</template>