<script setup lang="ts">
import { useAuthStore } from '@stores/index';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Select } from '@/components/form';
// import { PASSWORD, USERNAME } from '@/constants';
import { queryRoles } from '@/services/model_server';

const router = useRouter();
const authStore = useAuthStore();

const { account } = storeToRefs(authStore);
// 表单数据
const form = reactive({
  username: account.value.username,
  password: account.value.password,
});

// 状态管理
const isLoading = ref(false);
const showPassword = ref(false);

const errors = reactive({
  username: '',
  password: '',
  general: '',
});

// 表单验证
const validateForm = () => {
  let isValid = true;

  // 重置错误信息
  errors.username = '';
  errors.password = '';
  errors.general = '';

  // 验证用户名
  if (!form.username.trim()) {
    errors.username = '请输入用户名';
    isValid = false;
  } else if (form.username.length < 3) {
    errors.username = '用户名至少3个字符';
    isValid = false;
  }

  // 验证密码
  if (!form.password) {
    errors.password = '请输入密码';
    isValid = false;
  } else if (form.password.length < 6) {
    errors.password = '密码至少6个字符';
    isValid = false;
  }

  return isValid;
};

// 登录处理
const handleLogin = async () => {
  if (!validateForm()) {
    return;
  }

  isLoading.value = true;

  try {
    const success = await authStore.login({
      username: form.username,
      password: form.password,
      role: role.value.split(','), // 角色
    });

    if (success) {
      // 登录成功

      // 获取重定向路径，如果没有则跳转到首页
      const redirectPath =
        (router.currentRoute.value.query.redirect as string) || '/home';
      window.location.reload();
      router.push(redirectPath);
    } else {
      // 登录失败
      errors.general = '用户名或密码错误';
    }
  } catch (error) {
    errors.general =
      error instanceof Error ? error.message : '登录请求失败，请稍后重试';
  } finally {
    isLoading.value = false;
  }
};

// 切换密码显示/隐藏
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};

// // 重置表单
// const resetForm = () => {
//   form.username = '';
//   form.password = '';
//   errors.username = '';
//   errors.password = '';
//   errors.general = '';
// };

const role = ref();
const roles = ref<{ label: string; value: any }[]>([]);

onMounted(async () => {
  const res = await queryRoles();
  roles.value = res.map((item: any) => ({
    label: item.role,
    value: item.code.join(','),
  }));
  role.value = roles.value[0].value;
});
</script>

<template>
  <div class="flex items-center justify-center min-h-screen font-base">
    <div class="w-full max-w-sm rounded p-8">
      <header class="text-center mb-8">
        <h1 class="text-[32px] font-bold text-text-1 leading-sm">
          安踏AI 设计室
        </h1>
      </header>

      <!-- 登录表单 -->
      <form class="space-y-3" @submit.prevent="handleLogin">
        <div class="space-y-1.5">
          <label
            for="username"
            class="flex items-center gap-1 text-base font-medium text-text-2"
          >
            用户名
          </label>
          <div class="relative">
            <input
              id="username"
              v-model.trim="form.username"
              type="text"
              class="input-base"
              :class="{
                'border-error shadow-error focus:border-error focus:shadow-error':
                  errors.username,
                'opacity-60 cursor-not-allowed': isLoading,
              }"
              placeholder="邮箱、工号、手机号码"
              autocomplete="username"
              :disabled="isLoading"
            />
          </div>
          <div
            v-if="errors.username"
            class="h-4 flex items-center gap-1 text-base text-error"
          >
            <span class="text-xs"> {{ errors.username }}</span>
          </div>
        </div>

        <!-- 密码输入 -->
        <div class="space-y-1.5">
          <label
            for="password"
            class="flex items-center gap-1 text-base font-medium text-text-2"
          >
            密码
          </label>
          <div class="relative">
            <input
              id="password"
              v-model.trim="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="input-base pr-10"
              :class="{
                'border-error shadow-error focus:border-error focus:shadow-error':
                  errors.password,
                'opacity-60 cursor-not-allowed': isLoading,
              }"
              placeholder="请输入密码"
              autocomplete="current-password"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-sm text-text-3 hover:text-text-2 hover:bg-fill-3 rounded-sm transition-fast focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="isLoading"
              @click="togglePasswordVisibility"
            >
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
          <div
            v-if="errors.password"
            class="h-4 flex items-center gap-1 text-xs text-error"
          >
            <span class="text-xs"> {{ errors.password }}</span>
          </div>
        </div>

        <div class="space-y-1.5">
          <label
            for="password"
            class="flex items-center gap-1 text-base font-medium text-text-2"
          >
            角色
          </label>

          <Select v-model="role" :options="roles" />
        </div>

        <!-- 通用错误信息 -->
        <div class="flex items-center justify-center">
          <div
            v-if="errors.general"
            class="bg-fill-2 border border-error rounded px-2 py-0.5 text-center"
          >
            <div
              class="flex items-center justify-center gap-1 text-xs text-error"
            >
              <span class="text-xs"> {{ errors.general }}</span>
            </div>
          </div>
        </div>

        <!-- 登录按钮 -->
        <button
          type="submit"
          class="btn-primary w-full gap-2 h-10"
          :class="{
            'opacity-80 cursor-not-allowed': isLoading,
          }"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="animate-spin text-sm">⏳</span>
          <span>{{ isLoading ? '登录中...' : '登录' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* 自定义样式补充 */
.shadow-error {
  box-shadow: 0 0 0 1px rgba(255, 107, 107, 0.6);
}

.bg-grid-pattern {
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}

/* 无障碍支持 */
@media (prefers-contrast: high) {
  .input-field {
    border-width: 2px;
  }

  .btn-primary {
    border: 2px solid var(--primary-color);
  }
}

/* 减少动画 */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* 暗色模式优化 */
@media (prefers-color-scheme: dark) {
  .bg-grid-pattern {
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  }
}
</style>
