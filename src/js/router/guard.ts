import type { Router } from 'vue-router';

import { useAppStore } from '@/stores/app';
import { useAuthStore } from '@/stores/auth';

/**
 * 通用守卫配置 - 处理页面标题、加载状态等
 * @param router
 */
function setupCommonGuard(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    const appStore = useAppStore();

    appStore.setLoading(true);
    next();
  });

  router.afterEach((_to, _from) => {
    const appStore = useAppStore();

    setTimeout(() => {
      appStore.setLoading(false);
    }, 100); // 短暂延迟确保页面渲染完成
  });
}

/**
 * 权限访问守卫配置 - 处理登录状态和页面访问权限
 * @param router
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    const authStore = useAuthStore();

    // 初始化认证状态（从localStorage恢复）
    // authStore.initializeAuth();

    const isAuthenticated = !!authStore.user && !!authStore.token;
    const requiresAuth = to.meta?.requiresAuth as boolean;
    const requiresGuest = to.meta?.requiresGuest as boolean;

    // 如果页面需要登录但用户未登录
    if (requiresAuth && !isAuthenticated) {
      console.log('Access denied: Authentication required');
      next({
        path: '/login',
        query: { redirect: to.fullPath }, // 保存原始路径用于登录后重定向
      });
      return;
    }

    if (requiresGuest && isAuthenticated) {
      const redirectPath = (to.query.redirect as string) || '/';
      next(redirectPath);
      return;
    }

    // // 检查用户状态是否有效
    // if (isAuthenticated && authStore.user) {
    //   // 可以在这里添加更多的用户状态检查
    //   // 例如：账号是否被禁用、权限是否足够等
    //   if (authStore.user.status === 0) {
    //     console.log('User account is disabled');
    //     authStore.logout();
    //     next('/login');
    //     return;
    //   }
    // }

    next();
  });
}

/**
 * 错误处理守卫 - 处理路由错误
 * @param router
 */
function setupErrorGuard(router: Router) {
  // 处理路由错误
  router.onError(error => {
    console.error('Router error:', error);
  });
}

/**
 * 开发环境守卫 - 开发时的调试信息
 * @param router
 */
function setupDevGuard(router: Router) {
  if (import.meta.env.DEV) {
    router.beforeEach((to, from, next) => {
      console.group('🧭 Router Navigation');
      console.log('From:', from.fullPath);
      console.log('To:', to.fullPath);
      console.log('Route Meta:', to.meta);
      console.groupEnd();

      next();
    });
  }
}

/**
 * 项目守卫配置 - 组合所有守卫
 * @param router
 */
function createRouterGuard(router: Router) {
  /** 通用守卫 - 页面标题、加载状态 */
  setupCommonGuard(router);

  /** 权限访问守卫 - 认证和授权 */
  // setupAccessGuard(router);

  /** 错误处理守卫 - 路由错误处理 */
  setupErrorGuard(router);

  /** 开发环境守卫 - 调试信息 */
  setupDevGuard(router);
}

export { createRouterGuard };
