import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../services/auth.service';
import type { AuthUser, ChangePasswordPayload, LoginPayload } from '../types/auth.types';

const storedUser = localStorage.getItem('refinansa_user');
const currentUser = ref<AuthUser | null>(storedUser ? JSON.parse(storedUser) : null);
const token = ref<string | null>(localStorage.getItem('refinansa_token'));

export function useAuth() {
  const router = useRouter();
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);

  const isAuthenticated = computed(() => Boolean(token.value && currentUser.value));
  const isAdmin = computed(() => currentUser.value?.role === 'ADMIN');
  const canManageUsers = computed(() =>
    ['ADMIN', 'SUPERVISOR'].includes(currentUser.value?.role || '')
  );

  const login = async (payload: LoginPayload) => {
      isLoading.value = true;
      errorMessage.value = null;

      try {
        const response = await authService.login(payload);
        token.value = response.data.token;
        currentUser.value = response.data.user;

        localStorage.setItem('refinansa_token', response.data.token);
        localStorage.setItem('refinansa_user', JSON.stringify(response.data.user));

        if (response.data.user.mustChangePassword) {
          await router.push('/change-password');
        } else {
          await router.push('/dashboard');
        }
      } catch (err: any) {
        errorMessage.value =
          err.response?.data?.message || 'No se pudo conectar con el servidor';
      } finally {
        isLoading.value = false;
      }
    };

  const changePassword = async (payload: ChangePasswordPayload) => {
    isLoading.value = true;
    errorMessage.value = null;

    try {
      await authService.changePassword(payload);
      if (currentUser.value) {
        currentUser.value = { ...currentUser.value, mustChangePassword: false };
        localStorage.setItem('refinansa_user', JSON.stringify(currentUser.value));
      }
      await router.push('/dashboard');
    } catch (err: any) {
      const fieldErrors = err.response?.data?.errors;
      const firstFieldError = fieldErrors
        ? (Object.values(fieldErrors).flat()[0] as string)
        : null;
      errorMessage.value =
        firstFieldError || err.response?.data?.message || 'Error al actualizar la contraseña';
    } finally {
      isLoading.value = false;
    }
  };

  const logout = async () => {
    token.value = null;
    currentUser.value = null;
    localStorage.removeItem('refinansa_token');
    localStorage.removeItem('refinansa_user');
    await router.push('/login');
  };

  return {
    currentUser,
    isAuthenticated,
    isAdmin,
    canManageUsers,
    isLoading,
    errorMessage,
    changePassword,
    login,
    logout,
  };
}