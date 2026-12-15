<script setup lang="ts">
import { reactive, ref } from 'vue';
import { KeyIcon, LockClosedIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline';
import AuthLayout from '../../../layouts/AuthLayout.vue';
import { useAuth } from '../composables/useAuth';

const { currentUser, changePassword, logout, isLoading, errorMessage } = useAuth();
const localError = ref<string | null>(null);

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const handleSubmit = async () => {
  localError.value = null;
  if (form.newPassword !== form.confirmPassword) {
    localError.value = 'La confirmación no coincide con la nueva contraseña';
    return;
  }
  await changePassword({
    currentPassword: form.currentPassword,
    newPassword: form.newPassword,
  });
};
</script>

<template>
  <AuthLayout>
    <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">
      <div class="text-center mb-6">
        <div
          class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-pastel-peach text-pastel-peachText flex items-center justify-center"
        >
          <KeyIcon class="w-7 h-7" />
        </div>
        <h2 class="text-xl font-bold text-brand-navy">Actualización de Contraseña</h2>
        <p class="text-xs text-slate-500 mt-1">
          Hola <span class="font-semibold text-slate-700">{{ currentUser?.fullName }}</span
          >, por seguridad debes definir una contraseña personal antes de continuar.
        </p>
      </div>

      <div
        v-if="localError || errorMessage"
        class="mb-4 p-3 rounded-xl bg-pastel-rose text-pastel-roseText text-xs font-medium"
      >
        {{ localError || errorMessage }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Contraseña temporal actual
          </label>
          <div class="relative">
            <LockClosedIcon class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="form.currentPassword"
              type="password"
              required
              class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Nueva contraseña (mín. 8 caracteres, 1 mayúscula y 1 número)
          </label>
          <input
            v-model="form.newPassword"
            type="password"
            required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Confirmar nueva contraseña
          </label>
          <input
            v-model="form.confirmPassword"
            type="password"
            required
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full py-2.5 px-4 rounded-xl bg-brand-primary hover:bg-brand-hover text-white font-semibold text-sm transition disabled:opacity-60"
        >
          {{ isLoading ? 'Guardando...' : 'Actualizar e ingresar' }}
        </button>

        <button
          type="button"
          @click="logout"
          class="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-slate-500 hover:text-slate-700"
        >
          <ArrowRightOnRectangleIcon class="w-4 h-4" />
          <span>Cancelar y cerrar sesión</span>
        </button>
      </form>
    </div>
  </AuthLayout>
</template>