<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline';
import AuthLayout from '../../../layouts/AuthLayout.vue';
import { useAuth } from '../composables/useAuth';

const { login, isLoading, errorMessage } = useAuth();
const showPassword = ref(false);

const form = reactive({
  email: '',
  password: '',
});

const handleSubmit = async () => {
  await login({
    email: form.email,
    password: form.password,
  });
};
</script>

<template>
  <AuthLayout>
    <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">
      <!-- Encabezado -->
      <div class="text-center mb-8">
        <div
          class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-pastel-sky text-pastel-skyText flex items-center justify-center"
        >
          <ShieldCheckIcon class="w-8 h-8" />
        </div>
        <h2 class="text-2xl font-bold text-brand-navy">Refinansa Perú</h2>
        <p class="text-sm text-slate-500 mt-1">Ingresa tus credenciales corporativas</p>
      </div>

      <!-- Alerta de error -->
      <div
        v-if="errorMessage"
        class="mb-5 p-3.5 rounded-xl bg-pastel-rose text-pastel-roseText text-xs font-medium border border-rose-200"
      >
        {{ errorMessage }}
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleSubmit" class="space-y-5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">
            Correo electrónico
          </label>
          <div class="relative">
            <EnvelopeIcon
              class="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              v-model="form.email"
              type="email"
              required
              placeholder="usuario@refinansaperu.com.pe"
              class="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Contraseña</label>
          <div class="relative">
            <LockClosedIcon
              class="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              placeholder="••••••••"
              class="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <EyeSlashIcon v-if="showPassword" class="w-5 h-5" />
              <EyeIcon v-else class="w-5 h-5" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full py-2.5 px-4 rounded-xl bg-brand-primary hover:bg-brand-hover text-white font-semibold text-sm shadow-md shadow-indigo-200 transition disabled:opacity-60"
        >
          {{ isLoading ? 'Validando acceso...' : 'Iniciar sesión' }}
        </button>
      </form>
    </div>
  </AuthLayout>
</template>