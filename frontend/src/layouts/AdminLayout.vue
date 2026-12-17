<script setup lang="ts">
import {
  HomeIcon,
  UsersIcon,
  ArrowRightOnRectangleIcon,
  BanknotesIcon,
  PhoneArrowUpRightIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline';
import { useRoute } from 'vue-router';
import { useAuth } from '../modules/auth/composables/useAuth';

const route = useRoute();
const { currentUser, canManageUsers, logout } = useAuth();

const isActive = (path: string) => route.path.startsWith(path);
</script>

<template>
  <div class="min-h-screen flex bg-pastel-canvas">
    <!-- Sidebar Pastel -->
    <aside class="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between">
      <div>
        <!-- Marca -->
        <div class="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
          <div class="p-2 rounded-xl bg-pastel-sky text-pastel-skyText">
            <ShieldCheckIcon class="w-6 h-6" />
          </div>
          <div>
            <p class="font-bold text-brand-navy text-sm leading-tight">Refinansa Perú</p>
            <span class="text-xs text-slate-400">Plataforma Operativa</span>
          </div>
        </div>

        <!-- Menú de Navegación -->
        <nav class="p-4 space-y-1.5">
          <RouterLink
            to="/dashboard"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            :class="
              isActive('/dashboard')
                ? 'bg-pastel-sky text-pastel-skyText font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            "
          >
            <HomeIcon class="w-5 h-5" />
            <span>Dashboard & KPIs</span>
          </RouterLink>

          <RouterLink
            v-if="canManageUsers"
            to="/users"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            :class="
              isActive('/users')
                ? 'bg-pastel-lavender text-pastel-lavenderText font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            "
          >
            <UsersIcon class="w-5 h-5" />
            <span>Gestión de Usuarios</span>
          </RouterLink>

          <RouterLink
            to="/score-telefonos"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            :class="
              isActive('/score-telefonos')
                ? 'bg-pastel-mint text-pastel-mintText font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            "
          >
            <PhoneArrowUpRightIcon class="w-5 h-5" />
            <span>Score de Teléfonos</span>
          </RouterLink>

          <RouterLink
            to="/recaudacion"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            :class="
              isActive('/recaudacion')
                ? 'bg-pastel-sky text-pastel-skyText font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            "
          >
            <BanknotesIcon class="w-5 h-5" />
            <span>Control Recaudación</span>
          </RouterLink>


        </nav>
      </div>

      <!-- Perfil & Cerrar Sesión -->
      <div class="p-4 border-t border-slate-100 bg-slate-50/50">
        <div class="mb-3 px-2">
          <p class="text-sm font-semibold text-brand-navy truncate">
            {{ currentUser?.fullName }}
          </p>
          <p class="text-xs text-slate-500 truncate">{{ currentUser?.email }}</p>
          <span
            class="inline-block mt-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-pastel-mint text-pastel-mintText"
          >
            {{ currentUser?.role }}
          </span>
        </div>

        <button
          @click="logout"
          class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-pastel-roseText bg-pastel-rose/70 hover:bg-pastel-rose transition-colors"
        >
          <ArrowRightOnRectangleIcon class="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>

    <!-- Área Principal -->
    <main class="flex-1 flex flex-col min-w-0">
      <header
        class="h-16 bg-white/80 backdrop-blur border-b border-slate-200/80 px-8 flex items-center justify-between"
      >
        <h1 class="text-base font-semibold text-brand-navy">
          {{ route.name === 'users' ? 'Administración de Personal' : 'Panel Principal' }}
        </h1>
        <span class="text-xs text-slate-400">Entorno Local • PostgreSQL</span>
      </header>

      <div class="p-8 max-w-[1600px] w-full mx-auto">
        <RouterView />
      </div>
    </main>
  </div>
</template>