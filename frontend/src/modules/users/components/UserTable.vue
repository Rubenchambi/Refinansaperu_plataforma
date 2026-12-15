<script setup lang="ts">
import {
  PencilSquareIcon,
  TrashIcon,
  KeyIcon,
  LockOpenIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/outline';
import type { UserItem } from '../types/user.types';

defineProps<{
  users: UserItem[];
  isAdmin: boolean;
}>();

const emit = defineEmits<{
  (e: 'edit', user: UserItem): void;
  (e: 'delete', user: UserItem): void;
  (e: 'unlock', user: UserItem): void;
  (e: 'resetPassword', user: UserItem): void;
}>();

const isLocked = (user: UserItem) =>
  Boolean(user.lockedUntil && new Date(user.lockedUntil) > new Date());
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/70">
          <th class="py-3.5 px-4">Documento</th>
          <th class="py-3.5 px-4">Colaborador</th>
          <th class="py-3.5 px-4">Rol</th>
          <th class="py-3.5 px-4">Estado & Seguridad</th>
          <th class="py-3.5 px-4 text-right" v-if="isAdmin">Acciones</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 text-sm">
        <tr v-for="user in users" :key="user.id" class="hover:bg-pastel-sky/20 transition-colors">
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700">
            {{ user.nroDocumento }}
          </td>

          <td class="py-3.5 px-4">
            <p class="font-semibold text-brand-navy">{{ user.fullName }}</p>
            <p class="text-xs text-slate-500">{{ user.email }}</p>
          </td>

          <td class="py-3.5 px-4">
            <span
              class="px-2.5 py-1 rounded-lg text-xs font-semibold"
              :class="{
                'bg-pastel-lavender text-pastel-lavenderText': user.role === 'ADMIN',
                'bg-pastel-sky text-pastel-skyText': user.role === 'SUPERVISOR',
                'bg-slate-100 text-slate-600': user.role === 'ANALISTA',
              }"
            >
              {{ user.role }}

            </span>
            <p class="text-[11px] text-slate-400 mt-1">
              {{ user.role === 'ADMIN' ? 'Todas las carteras' : `${user.carteraIds?.length || 0} cartera(s)` }}
            </p>
          </td>

          <td class="py-3.5 px-4">
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                :class="{
                  'bg-pastel-mint text-pastel-mintText': user.estado === 'ACTIVO',
                  'bg-pastel-peach text-pastel-peachText': user.estado === 'SUSPENDIDO',
                  'bg-pastel-rose text-pastel-roseText': user.estado === 'RETIRADO',
                }"
              >
                {{ user.estado }}
              </span>

              <span
                v-if="isLocked(user) || user.failedAttempts >= 5"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-pastel-rose text-pastel-roseText"
                title="Cuenta bloqueada por intentos fallidos"
              >
                <ExclamationTriangleIcon class="w-3.5 h-3.5" />
                Bloqueado
              </span>

              <span
                v-if="user.mustChangePassword"
                class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800"
              >
                Clave temporal
              </span>
            </div>
          </td>

          <td class="py-3.5 px-4 text-right" v-if="isAdmin">
            <div class="inline-flex items-center gap-1.5">
              <button
                v-if="isLocked(user) || user.failedAttempts > 0"
                @click="emit('unlock', user)"
                title="Desbloquear cuenta"
                class="p-2 rounded-xl bg-pastel-mint/70 text-pastel-mintText hover:bg-pastel-mint transition"
              >
                <LockOpenIcon class="w-4 h-4" />
              </button>

              <button
                @click="emit('resetPassword', user)"
                title="Resetear contraseña temporal"
                class="p-2 rounded-xl bg-pastel-peach/70 text-pastel-peachText hover:bg-pastel-peach transition"
              >
                <KeyIcon class="w-4 h-4" />
              </button>

              <button
                @click="emit('edit', user)"
                title="Editar datos"
                class="p-2 rounded-xl bg-pastel-sky/70 text-pastel-skyText hover:bg-pastel-sky transition"
              >
                <PencilSquareIcon class="w-4 h-4" />
              </button>

              <button
                @click="emit('delete', user)"
                title="Dar de baja (Retirar)"
                class="p-2 rounded-xl bg-pastel-rose/70 text-pastel-roseText hover:bg-pastel-rose transition"
              >
                <TrashIcon class="w-4 h-4" />
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="users.length === 0">
          <td colspan="5" class="py-10 text-center text-sm text-slate-400">
            No se encontraron usuarios con los filtros aplicados.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>