import { reactive, ref } from 'vue';
import Swal from 'sweetalert2';
import { userService } from '../services/user.service';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserFilterQuery,
  UserItem,
} from '../types/user.types';

export function useUsers() {
  const users = ref<UserItem[]>([]);
  const isLoading = ref(false);
  const meta = reactive({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const filters = reactive<UserFilterQuery>({
    search: '',
    role: '',
    estado: '',
    page: 1,
    limit: 10,
  });

  const fetchUsers = async () => {
    isLoading.value = true;
    try {
      const response = await userService.getAll(filters);
      users.value = response.items;
      Object.assign(meta, response.meta);
    } finally {
      isLoading.value = false;
    }
  };

  const createUser = async (payload: CreateUserPayload) => {
    await userService.create(payload);
    await Swal.fire({
      icon: 'success',
      title: 'Usuario creado',
      text: 'El usuario deberá cambiar su contraseña al iniciar sesión por primera vez.',
      confirmButtonColor: '#4F46E5',
    });
    await fetchUsers();
  };

  const updateUser = async (id: number, payload: UpdateUserPayload) => {
    await userService.update(id, payload);
    await Swal.fire({
      icon: 'success',
      title: 'Usuario actualizado',
      timer: 1600,
      showConfirmButton: false,
    });
    await fetchUsers();
  };

  const confirmAndDeleteUser = async (user: UserItem) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: '¿Dar de baja al usuario?',
      text: `${user.fullName} pasará a estado RETIRADO y perderá acceso al sistema.`,
      showCancelButton: true,
      confirmButtonText: 'Sí, retirar usuario',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#BE123C',
    });

    if (!result.isConfirmed) return;

    try {
      await userService.remove(user.id);
      await Swal.fire({
        icon: 'success',
        title: 'Usuario retirado',
        timer: 1500,
        showConfirmButton: false,
      });
      await fetchUsers();
    } catch (err: any) {
      await Swal.fire({
        icon: 'error',
        title: 'No se pudo completar',
        text: err.response?.data?.message || 'Error al retirar usuario',
      });
    }
  };

  const handleUnlockUser = async (user: UserItem) => {
    const result = await Swal.fire({
      icon: 'question',
      title: '¿Desbloquear cuenta?',
      text: `Se limpiarán los intentos fallidos de ${user.fullName} y su cuenta quedará ACTIVA.`,
      showCancelButton: true,
      confirmButtonText: 'Desbloquear ahora',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#15803D',
    });

    if (!result.isConfirmed) return;

    await userService.unlockAccount(user.id);
    await Swal.fire({
      icon: 'success',
      title: 'Cuenta desbloqueada',
      timer: 1500,
      showConfirmButton: false,
    });
    await fetchUsers();
  };

  const handleResetPassword = async (user: UserItem) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: '¿Resetear contraseña?',
      text: `Se generará una contraseña temporal para ${user.fullName} y se le exigirá cambiarla al ingresar.`,
      showCancelButton: true,
      confirmButtonText: 'Generar clave temporal',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#4F46E5',
    });

    if (!result.isConfirmed) return;

    const tempPassword = await userService.resetTemporaryPassword(user.id);
    await Swal.fire({
      icon: 'success',
      title: 'Contraseña temporal lista',
      html: `Entrega esta clave al usuario:<br><div style="margin-top:10px;padding:10px;background:#F1F5F9;border-radius:8px;font-family:monospace;font-size:18px;font-weight:bold;color:#0F172A;">${tempPassword}</div>`,
      confirmButtonText: 'Copiado',
      confirmButtonColor: '#4F46E5',
    });
    await fetchUsers();
  };

  return {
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
  };
}