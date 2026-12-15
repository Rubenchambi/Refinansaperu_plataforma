<script setup lang="ts">
import {
  UsersIcon,
  CheckCircleIcon,
  PauseCircleIcon,
  BoltIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/vue/24/outline';
import StatPastelCard from '../../../shared/components/StatPastelCard.vue';
import { useAuth } from '../../auth/composables/useAuth';
import { useDashboard } from '../composables/useDashboard';

const { currentUser, canManageUsers } = useAuth();
const { stats, isLoading } = useDashboard();
</script>

<template>
  <div class="space-y-8">
    <!-- Bienvenida -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-6 flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-brand-navy">
          Hola, {{ currentUser?.fullName }}
        </h2>
        <p class="text-sm text-slate-500 mt-1">
          Resumen operativo de accesos y personal registrado en Refinansa Perú.
        </p>
      </div>
      <span class="px-3.5 py-1.5 rounded-xl bg-pastel-sky text-pastel-skyText text-xs font-semibold">
        Rol: {{ currentUser?.role }}
      </span>
    </div>

    <!-- Tarjetas KPIs -->
    <div v-if="canManageUsers">
      <div v-if="isLoading" class="text-sm text-slate-400">Cargando indicadores...</div>

      <div v-else-if="stats" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatPastelCard
            title="Personal Operativo"
            :value="stats.totalOperativos"
            subtitle="Activos + Suspendidos"
            :icon="UsersIcon"
            variant="sky"
          />
          <StatPastelCard
            title="Cuentas Activas"
            :value="stats.porEstado.activos"
            subtitle="Con acceso habilitado"
            :icon="CheckCircleIcon"
            variant="mint"
          />
          <StatPastelCard
            title="Conectados Hoy"
            :value="stats.activosHoy"
            subtitle="Iniciaron sesión hoy"
            :icon="BoltIcon"
            variant="lavender"
          />
          <StatPastelCard
            title="Suspendidos"
            :value="stats.porEstado.suspendidos"
            subtitle="Acceso pausado"
            :icon="PauseCircleIcon"
            variant="peach"
          />
        </div>

        <!-- Distribución por Roles -->
        <div class="bg-white rounded-2xl border border-slate-200/70 p-6">
          <h3 class="text-sm font-bold text-brand-navy mb-4">Distribución por Perfil</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 rounded-xl bg-pastel-lavender/50 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <ShieldCheckIcon class="w-5 h-5 text-pastel-lavenderText" />
                <span class="text-sm font-medium text-slate-700">Administradores</span>
              </div>
              <span class="text-lg font-bold text-pastel-lavenderText">{{ stats.porRol.admin }}</span>
            </div>

            <div class="p-4 rounded-xl bg-pastel-sky/50 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <UserGroupIcon class="w-5 h-5 text-pastel-skyText" />
                <span class="text-sm font-medium text-slate-700">Supervisores</span>
              </div>
              <span class="text-lg font-bold text-pastel-skyText">{{ stats.porRol.supervisor }}</span>
            </div>

            <div class="p-4 rounded-xl bg-pastel-mint/50 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <UsersIcon class="w-5 h-5 text-pastel-mintText" />
                <span class="text-sm font-medium text-slate-700">Analistas</span>
              </div>
              <span class="text-lg font-bold text-pastel-mintText">{{ stats.porRol.analista }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>