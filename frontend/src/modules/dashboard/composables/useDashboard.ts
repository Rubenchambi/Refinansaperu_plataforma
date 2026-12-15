import { onMounted, ref } from 'vue';
import { userService } from '../../users/services/user.service';
import type { UserKpiStats } from '../../users/types/user.types';

export function useDashboard() {
  const stats = ref<UserKpiStats | null>(null);
  const isLoading = ref(false);

  const loadStats = async () => {
    isLoading.value = true;
    try {
      stats.value = await userService.getStats();
    } finally {
      isLoading.value = false;
    }
  };

  onMounted(loadStats);

  return { stats, isLoading, loadStats };
}