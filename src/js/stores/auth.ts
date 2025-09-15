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

export const useAuthStore = defineStore(
  'auth',
  () => {
    // State
    const user = ref<User | null>(null);
    const token = ref<string>('');
    const isLoading = ref(false);
    const lastLoginAttempt = ref<Date | null>(null);
    const role = ref<string[]>([]);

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
    const login = async (data: {
      username: string;
      password: string;
      role?: string[];
    }): Promise<boolean> => {
      isLoading.value = true;
      lastLoginAttempt.value = new Date();
      const { username, password, role: _role } = data;

      try {
        // 模拟API调用
        const _user = await signin({ username, password });
        //
        account.password = password;
        account.username = username;
        role.value = _role || [];

        // 设置用户信息
        user.value = _user as User;
        token.value = _user.api;

        // 保存到localStorage
        // localStorage.setItem('user', JSON.stringify(_user));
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

      localStorage.removeItem('token');
      // 全部清除
      // localStorage.clear();

      // 重置相关状态
      lastLoginAttempt.value = null;
    };

    const resetLoginAttempts = () => {
      lastLoginAttempt.value = null;
    };

    return {
      // State
      user,
      token,
      role,
      isLoading,
      lastLoginAttempt,

      account,

      // Getters
      isAuthenticated,
      userDisplayName,

      // Actions
      login,
      logout,
      resetLoginAttempts,
    };
  },
  {
    persist: {
      key: 'auth',
      storage: localStorage,
    },
  }
);
