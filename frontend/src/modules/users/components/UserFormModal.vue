<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { XMarkIcon, FolderOpenIcon } from '@heroicons/vue/24/outline';
import { scoreTelefonoService } from '../../score-telefonos/services/score-telefono.service';
import type { CarteraOption } from '../../score-telefonos/types/score-telefono.types';
import type { CreateUserPayload, UpdateUserPayload, UserItem } from '../types/user.types';

const props = defineProps<{
  isOpen: boolean;
  editingUser: UserItem | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submitCreate', payload: CreateUserPayload): Promise<void>;
  (e: 'submitUpdate', id: number, payload: UpdateUserPayload): Promise<void>;
}>();

const isSubmitting = ref(false);
const isLoadingCarteras = ref(false);
const formError = ref<string | null>(null);
const disponiblesCarteras = ref<CarteraOption[]>([]);

const form = reactive({
  nroDocumento: '',
  fullName: '',
  email: '',
  telefono: '',
  direccion: '',
  sexo: '' as '' | 'M' | 'F',
  fechaNac: '',
  role: 'ANALISTA' as 'ADMIN' | 'SUPERVISOR' | 'ANALISTA',
  estado: 'ACTIVO' as 'ACTIVO' | 'SUSPENDIDO',
  password: '',
  carteraIds: [] as number[],
});

const fetchCarterasCatalogo = async () => {
  isLoadingCarteras.value = true;
  try {
    disponiblesCarteras.value = await scoreTelefonoService.getCarteras();
  } catch {
    disponiblesCarteras.value = [];
  } finally {
    isLoadingCarteras.value = false;
  }
};

watch(
  () => props.isOpen,
  async (open) => {
    if (!open) return;
    formError.value = null;

    if (props.editingUser) {
      form.nroDocumento = props.editingUser.nroDocumento;
      form.fullName = props.editingUser.fullName;
      form.email = props.editingUser.email;
      form.telefono = props.editingUser.telefono || '';
      form.direccion = props.editingUser.direccion || '';
      form.sexo = props.editingUser.sexo || '';
      form.fechaNac = props.editingUser.fechaNac ? props.editingUser.fechaNac.slice(0, 10) : '';
      form.role = props.editingUser.role;
      form.estado = props.editingUser.estado === 'SUSPENDIDO' ? 'SUSPENDIDO' : 'ACTIVO';
      form.password = '';
      form.carteraIds = [...(props.editingUser.carteraIds || [])];
    } else {
      form.nroDocumento = '';
      form.fullName = '';
      form.email = '';
      form.telefono = '';
      form.direccion = '';
      form.sexo = '';
      form.fechaNac = '';
      form.role = 'ANALISTA';
      form.estado = 'ACTIVO';
      form.password = 'Refinansa2026*';
      form.carteraIds = [];
    }

    await fetchCarterasCatalogo();
  }
);

const toggleAllCarteras = () => {
  if (form.carteraIds.length === disponiblesCarteras.value.length) {
    form.carteraIds = [];
  } else {
    form.carteraIds = disponiblesCarteras.value.map((c) => c.cartera_id);
  }
};

const handleSubmit = async () => {
  isSubmitting.value = true;
  formError.value = null;

  try {
    const baseData = {
      nroDocumento: form.nroDocumento.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      telefono: form.telefono.trim() || null,
      direccion: form.direccion.trim() || null,
      sexo: form.sexo || null,
      fechaNac: form.fechaNac || null,
      role: form.role,
      estado: form.estado,
      carteraIds: form.role === 'ADMIN' ? [] : form.carteraIds,
    };

    if (props.editingUser) {
      await emit('submitUpdate', props.editingUser.id, {
        ...baseData,
        ...(form.password ? { password: form.password } : {}),
      });
    } else {
      await emit('submitCreate', {
        ...baseData,
        password: form.password,
      });
    }
    emit('close');
  } catch (err: any) {
    const fieldErrors = err.response?.data?.errors;
    const firstFieldError = fieldErrors
      ? (Object.values(fieldErrors).flat()[0] as string)
      : null;
    formError.value = firstFieldError || err.response?.data?.message || 'Error al guardar';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto"
  >
    <div class="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden my-8">
      <div class="px-6 py-4 bg-pastel-sky/40 border-b border-slate-100 flex items-center justify-between">
        <h3 class="text-base font-bold text-brand-navy">
          {{ editingUser ? 'Editar Usuario y Carteras' : 'Registrar Nuevo Usuario' }}
        </h3>
        <button @click="emit('close')" class="p-1.5 rounded-lg text-slate-400 hover:bg-white">
          <XMarkIcon class="w-5 h-5" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
        <div
          v-if="formError"
          class="p-3 rounded-xl bg-pastel-rose text-pastel-roseText text-xs font-medium"
        >
          {{ formError }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">DNI / Documento *</label>
            <input
              v-model="form.nroDocumento"
              type="text"
              maxlength="20"
              required
              placeholder="Ej. 07458912"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nombre Completo *</label>
            <input
              v-model="form.fullName"
              type="text"
              required
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Correo Corporativo *</label>
            <input
              v-model="form.email"
              type="email"
              required
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Teléfono (9 dígitos)</label>
            <input
              v-model="form.telefono"
              type="text"
              maxlength="9"
              placeholder="999888777"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Sexo</label>
            <select v-model="form.sexo" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm">
              <option value="">Seleccionar...</option>
              <option value="M">Masculino (M)</option>
              <option value="F">Femenino (F)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Fecha de Nacimiento</label>
            <input
              v-model="form.fechaNac"
              type="date"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Rol en Sistema *</label>
            <select v-model="form.role" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm">
              <option value="ANALISTA">ANALISTA</option>
              <option value="SUPERVISOR">SUPERVISOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Estado *</label>
            <select v-model="form.estado" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm">
              <option value="ACTIVO">ACTIVO</option>
              <option value="SUSPENDIDO">SUSPENDIDO</option>
            </select>
          </div>

          <!-- Bloque de Asignación de Carteras -->
          <div class="md:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <FolderOpenIcon class="w-4 h-4 text-pastel-lavenderText" />
                <span class="text-xs font-bold text-brand-navy">Carteras Permitidas</span>
              </div>
              <button
                v-if="form.role !== 'ADMIN' && disponiblesCarteras.length > 0"
                type="button"
                @click="toggleAllCarteras"
                class="text-[11px] font-semibold text-brand-primary hover:underline"
              >
                {{
                  form.carteraIds.length === disponiblesCarteras.length
                    ? 'Quitar todas'
                    : 'Seleccionar todas'
                }}
              </button>
            </div>

            <p v-if="form.role === 'ADMIN'" class="text-xs text-pastel-lavenderText font-medium">
              Los usuarios con rol ADMIN tienen acceso automático a todas las carteras.
            </p>

            <div v-else-if="isLoadingCarteras" class="text-xs text-slate-400">
              Cargando catálogo de carteras desde SQL Server...
            </div>

            <div v-else-if="disponiblesCarteras.length === 0" class="text-xs text-slate-400">
              No se encontraron carteras disponibles.
            </div>

            <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
              <label
                v-for="cartera in disponiblesCarteras"
                :key="cartera.cartera_id"
                class="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80 cursor-pointer hover:bg-pastel-sky/20 transition text-xs"
              >
                <input
                  v-model="form.carteraIds"
                  :value="cartera.cartera_id"
                  type="checkbox"
                  class="rounded text-brand-primary focus:ring-brand-primary"
                />
                <span class="font-semibold text-slate-700 truncate">
                  {{ cartera.cartera_id }} - {{ cartera.cartera }}
                </span>
              </label>
            </div>
          </div>

          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              {{ editingUser ? 'Nueva Contraseña (dejar vacío para mantener)' : 'Contraseña Temporal Inicial *' }}
            </label>
            <input
              v-model="form.password"
              type="text"
              :required="!editingUser"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono bg-slate-50"
            />
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-5 py-2 rounded-xl text-sm font-semibold bg-brand-primary hover:bg-brand-hover text-white disabled:opacity-60"
          >
            {{ isSubmitting ? 'Guardando...' : 'Guardar Usuario' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>