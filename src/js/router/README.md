# 路由系统说明

## 概述

本项目使用 Vue Router 实现单页应用的路由管理，并通过自定义路由守卫提供认证保护、访问控制和用户体验优化。

## 路由配置

### 路由结构

```typescript
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: 'Login',
      icon: '🔐',
      requiresGuest: true, // 只有未登录用户可访问
    },
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      title: 'Home',
      icon: '🏠',
      requiresAuth: true, // 需要登录
    },
  },
  // ... 其他路由
];
```

### 路由元信息

- `title`: 页面标题，会显示在浏览器标题栏
- `icon`: 页面图标，用于导航菜单显示
- `requiresAuth`: 需要登录才能访问
- `requiresGuest`: 只有未登录用户可以访问（如登录页）

## 路由守卫

### 守卫类型

1. **通用守卫 (setupCommonGuard)**
   - 设置页面标题
   - 管理加载状态
   - 提供统一的页面切换体验

2. **权限访问守卫 (setupAccessGuard)**
   - 检查用户认证状态
   - 处理登录重定向
   - 保护需要认证的页面
   - 验证用户账号状态

3. **错误处理守卫 (setupErrorGuard)**
   - 捕获路由错误
   - 显示用户友好的错误信息
   - 清理异常状态

4. **开发环境守卫 (setupDevGuard)**
   - 开发时的路由调试信息
   - 帮助开发者追踪路由变化

### 认证流程

#### 访问受保护页面

1. 用户访问需要认证的页面（`requiresAuth: true`）
2. 守卫检查用户登录状态
3. 如果未登录，重定向到 `/login?redirect=原始路径`
4. 用户登录成功后，自动跳转回原始页面

#### 登录页面保护

1. 已登录用户访问登录页面（`requiresGuest: true`）
2. 守卫检测到用户已登录
3. 自动重定向到首页或原始目标页面

#### 用户状态验证

- 检查 `localStorage` 中的认证信息
- 验证用户账号状态（如是否被禁用）
- 自动清理无效的认证状态

## 使用示例

### 基础路由跳转

```typescript
// 在组件中使用
const router = useRouter();

// 跳转到指定页面
router.push('/tools');

// 带参数跳转
router.push({ name: 'Settings', query: { tab: 'profile' } });
```

### 登录重定向

```typescript
// 登录成功后的重定向处理
const redirectPath =
  (router.currentRoute.value.query.redirect as string) || '/';
router.push(redirectPath);
```

### 条件性导航

```typescript
// 根据认证状态显示不同内容
const authStore = useAuthStore();

// 在模板中
<template>
  <nav-item v-if="authStore.isAuthenticated" to="/dashboard">
    Dashboard
  </nav-item>
  <login-button v-else @click="router.push('/login')">
    Login
  </login-button>
</template>
```

## 注意事项

1. **CEP 兼容性**: 使用 `createWebHashHistory()` 确保与 Adobe CEP 环境兼容
2. **状态持久化**: 认证状态通过 `localStorage` 持久化
3. **错误处理**: 所有路由错误都会显示用户友好的通知
4. **性能优化**: 使用懒加载组件减少初始包大小

## 扩展功能

### 添加新的受保护页面

```typescript
{
  path: '/admin',
  name: 'Admin',
  component: () => import('@/pages/Admin.vue'),
  meta: {
    title: 'Admin Panel',
    icon: '👑',
    requiresAuth: true,
    requiresRole: 'admin', // 可扩展角色检查
  },
}
```

### 自定义守卫

```typescript
// 在 guard.ts 中添加新的守卫函数
function setupRoleGuard(router: Router) {
  router.beforeEach((to, from, next) => {
    const requiredRole = to.meta?.requiresRole;
    if (requiredRole) {
      const authStore = useAuthStore();
      if (authStore.user?.role !== requiredRole) {
        next('/unauthorized');
        return;
      }
    }
    next();
  });
}

// 在 createRouterGuard 中注册
function createRouterGuard(router: Router) {
  setupCommonGuard(router);
  setupAccessGuard(router);
  setupRoleGuard(router); // 添加角色守卫
  setupErrorGuard(router);
  setupDevGuard(router);
}
```
