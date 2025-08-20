import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { signin } from '@/services/auth';

// 用户接口
interface User {
  id: string;
  api: string;
  status: number;
  username: string;
}

// 认证响应接口 (暂未使用，预留给未来扩展)
// interface AuthResponse {
//   user: User;
//   token: string;
//   expiresAt: Date;
// }

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null);
  const token = ref<string>('');
  const isLoading = ref(false);
  const lastLoginAttempt = ref<Date | null>(null);

  const account = reactive({
    username: '',
    password: '',
  });

  // Getters
  const isAuthenticated = computed(() => {
    return !!user.value && !!token.value;
  });

  const userDisplayName = computed(() => {
    return user.value?.username || 'Guest';
  });

  // Actions
  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    isLoading.value = true;
    lastLoginAttempt.value = new Date();

    try {
      // 模拟API调用
      const _user = await signin({ username, password });
      //
      account.password = password;
      account.username = username;

      console.log('Login successful:', user);

      // 设置用户信息
      user.value = _user as User;
      token.value = _user.api;

      // 保存到localStorage
      localStorage.setItem('user', JSON.stringify(_user));
      localStorage.setItem('token', _user.api);
      isLoading.value = false;
      return true;
    } catch {
      isLoading.value = false;
      throw new Error('登录失败，请检查用户名和密码');
    }
  };

  const logout = () => {
    user.value = null;
    token.value = '';

    localStorage.removeItem('user');
    localStorage.removeItem('token');
    // 全部清除
    localStorage.clear();

    // 重置相关状态
    lastLoginAttempt.value = null;
    window.location.reload();
  };

  const initializeAuth = () => {
    // 从localStorage恢复认证状态
    try {
      const savedUser = localStorage.getItem('user');
      const savedToken = localStorage.getItem('token');

      if (savedUser && savedToken) {
        user.value = JSON.parse(savedUser);
        token.value = savedToken;

        // 这里可以添加token验证逻辑
        // 如果token过期，则自动登出
      }
    } catch (error) {
      console.warn('Failed to restore auth state:', error);
      logout();
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...updates };
      localStorage.setItem('user', JSON.stringify(user.value));
    }
  };

  const changePassword = async (
    oldPassword: string,
    newPassword: string
  ): Promise<boolean> => {
    isLoading.value = true;

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 模拟密码验证（实际项目中应该调用后端API）
      if (oldPassword === '123456' && newPassword.length >= 6) {
        // 密码修改成功
        return true;
      } else {
        return false;
      }
    } finally {
      isLoading.value = false;
    }
  };

  const resetLoginAttempts = () => {
    lastLoginAttempt.value = null;
  };

  return {
    // State
    user,
    token,
    isLoading,
    lastLoginAttempt,

    account,

    // Getters
    isAuthenticated,
    userDisplayName,

    // Actions
    login,
    logout,
    initializeAuth,
    updateUser,
    changePassword,
    resetLoginAttempts,
  };
});
