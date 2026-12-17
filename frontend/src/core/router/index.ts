import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../../modules/auth/views/LoginView.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/change-password',
    name: 'change-password',
    component: () => import('../../modules/auth/views/ChangePasswordView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/',
    component: () => import('../../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('../../modules/dashboard/views/DashboardView.vue'),
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('../../modules/users/views/UsersView.vue'),
        meta: { roles: ['ADMIN', 'SUPERVISOR'] },
      },
      {
        path: 'score-telefonos',
        name: 'score-telefonos',
        component: () => import('../../modules/score-telefonos/views/ScoreTelefonosView.vue'),
      },
      {
        path: 'recaudacion',
        name: 'recaudacion',
        component: () => import('../../modules/recaudacion/views/RecaudacionView.vue'),
      },


    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard de Seguridad
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('refinansa_token');
  const rawUser = localStorage.getItem('refinansa_user');
  const user = rawUser ? JSON.parse(rawUser) : null;

  if (to.meta.requiresAuth && !token) {
    return next({ name: 'login' });
  }

  if (to.meta.guestOnly && token) {
    return next({ name: 'dashboard' });
  }

  if (token && user?.mustChangePassword && to.name !== 'change-password') {
    return next({ name: 'change-password' });
  }

  // Si ya cambió su clave, no permitir volver a /change-password
  if (token && !user?.mustChangePassword && to.name === 'change-password') {
    return next({ name: 'dashboard' });
  }
  
  const allowedRoles = to.meta.roles as string[] | undefined;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return next({ name: 'dashboard' });
  }

  next();
});

export default router;