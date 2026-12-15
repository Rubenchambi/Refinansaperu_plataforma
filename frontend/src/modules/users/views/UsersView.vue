<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { MagnifyingGlassIcon, PlusIcon } from '@heroicons/vue/24/outline';
import { useAuth } from '../../auth/composables/useAuth';
import UserFormModal from '../components/UserFormModal.vue';
import UserTable from '../components/UserTable.vue';
import { useUsers } from '../composables/useUsers';
import  type { UserItem } from '../types/user.types';

const { isAdmin } = useAuth();
const {
  users,
  meta,
  filters,
  isLoading,
  fetchUsers,
  createUser,
  updateUser,
  confirmAndDeleteUser,
  handleUnlockUser,
  handleResetPassword,
} = useUsers();

const isModalOpen = ref(false);
const editingUser = ref<UserItem | null>(null);

const openCreateModal = () => {
  editingUser.value = null;
  isModalOpen.value = true;
};

const openEditModal = (user: UserItem) => {
  editingUser.value = user;
  isModalOpen.value = true;
};

const applyFilters = () => {
  filters.page = 1;
  fetchUsers();
};

const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > meta.totalPages) return;
  filters.page = newPage;
  fetchUsers();
};

onMounted(fetchUsers);
</script>

<template>
  <div class="space-y-6">
    <!-- Barra superior: Búsqueda, Filtros y Botón Nuevo -->
    <div class="bg-white rounded-2xl border border-slate-200/70 p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
        <div class="relative flex-1 max-w-xs">
          <MagnifyingGlassIcon class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="filters.search"
            @keyup.enter="applyFilters"
            type="text"
            placeholder="Buscar DNI, nombre o correo..."
            class="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>

        <select
          v-model="filters.role"
          @change="applyFilters"
          class="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">Todos los roles</option>
          <option value="ADMIN">ADMIN</option>
          <option value="SUPERVISOR">SUPERVISOR</option>
          <option value="ANALISTA">ANALISTA</option>
        </select>

        <select
          v-model="filters.estado"
          @change="applyFilters"
          class="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="">Activos y Suspendidos</option>
          <option value="ACTIVO">Solo Activos</option>
          <option value="SUSPENDIDO">Solo Suspendidos</option>
          <option value="RETIRADO">Histórico Retirados</option>
        </select>

        <button
          @click="applyFilters"
          class="px-4 py-2 rounded-xl bg-pastel-sky text-pastel-skyText text-sm font-semibold hover:bg-sky-200/70 transition"
        >
          Filtrar
        </button>
      </div>

      <button
        v-if="isAdmin"
        @click="openCreateModal"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-sm font-semibold shadow-sm transition"
      >
        <PlusIcon class="w-5 h-5" />
        <span>Nuevo Usuario</span>
      </button>
    </div>

    <!-- Tabla Principal -->
    <div class="bg-white rounded-2xl border border-slate-200/70 overflow-hidden shadow-xs">
      <div v-if="isLoading" class="p-8 text-center text-sm text-slate-400">
        Cargando registros...
      </div>

      <UserTable
        v-else
        :users="users"
        :is-admin="isAdmin"
        @edit="openEditModal"
        @delete="confirmAndDeleteUser"
        @unlock="handleUnlockUser"
        @reset-password="handleResetPassword"
      />

      <!-- Paginación -->
      <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
        <span>Mostrando {{ users.length }} de {{ meta.total }} registros</span>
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

    <!-- Modal Crear / Editar -->
    <UserFormModal
      :is-open="isModalOpen"
      :editing-user="editingUser"
      @close="isModalOpen = false"
      @submit-create="createUser"
      @submit-update="updateUser"
    />
  </div>
</template>