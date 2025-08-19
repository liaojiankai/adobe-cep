import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from 'vue-router';

import Home from '@/pages/Home/index.vue';
import Login from '@/pages/Login/index.vue';
import Settings from '@/pages/Settings.vue';

// Import route guards

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: 'Login',
      requiresGuest: true, // 未登录用户可访问
    },
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      title: 'Home',
      requiresAuth: true, // 需要登录
    },
  },

  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: {
      title: 'Settings',
      requiresAuth: true,
    },
  },
  {
    // Catch all 404s
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/',
  },
];

// Create router with hash history for CEP compatibility
const router = createRouter({
  // Use hash history for CEP extensions
  history: createWebHashHistory(),
  routes,
});

// Setup route guards

export default router;
