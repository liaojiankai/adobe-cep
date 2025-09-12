<!-- OverflowTooltip 组件使用示例 -->
<script setup lang="ts">
import { ref } from 'vue';

import OverflowTooltip from './overflow-tooltip.vue';

const containerWidth = ref(200);
const longText = ref(
  '这是一段非常长的文字内容，用来测试文字溢出时是否会显示 tooltip 功能'
);
const multilineText = ref(
  '这是一段多行文本的示例内容。当内容超过指定行数时，会显示 tooltip 来展示完整的文字内容。支持自定义最大行数和各种配置选项。'
);
</script>

<template>
  <div class="p-8 space-y-8">
    <h1 class="text-2xl font-bold">OverflowTooltip 组件示例</h1>

    <!-- 动态容器宽度测试 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">动态容器宽度测试</h2>
      <div>
        <label class="block mb-2"> 容器宽度: {{ containerWidth }}px </label>
        <input
          v-model="containerWidth"
          type="range"
          min="100"
          max="400"
          class="w-full"
        />
      </div>

      <div
        class="border border-gray-300 p-4 bg-gray-50"
        :style="{ width: containerWidth + 'px' }"
      >
        <OverflowTooltip :content="longText" class="text-blue-600" />
      </div>
      <p class="text-sm text-gray-500">
        调整滑块改变容器宽度，当文字溢出时会显示 tooltip
      </p>
    </div>

    <!-- 单行文本示例 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">单行文本示例</h2>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip content="短文本"> 短文本 </OverflowTooltip>
      </div>
      <p class="text-sm text-gray-500">短文本不会显示 tooltip</p>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText">
          {{ longText }}
        </OverflowTooltip>
      </div>
      <p class="text-sm text-gray-500">长文本溢出时显示 tooltip</p>
    </div>

    <!-- 多行文本示例 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">多行文本示例</h2>

      <div class="w-80 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="multilineText" :max-lines="2" />
      </div>
      <p class="text-sm text-gray-500">限制2行，超出时显示 tooltip</p>

      <div class="w-80 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="multilineText" :max-lines="3" />
      </div>
      <p class="text-sm text-gray-500">限制3行，超出时显示 tooltip</p>
    </div>

    <!-- 不同文字对齐方式 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">文字对齐方式</h2>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText" text-align="left" />
      </div>
      <p class="text-sm text-gray-500">左对齐</p>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText" text-align="center" />
      </div>
      <p class="text-sm text-gray-500">居中对齐</p>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText" text-align="right" />
      </div>
      <p class="text-sm text-gray-500">右对齐</p>
    </div>

    <!-- 自定义样式 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">自定义样式</h2>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText" class="text-red-500 font-bold" />
      </div>
      <p class="text-sm text-gray-500">红色粗体文字</p>
    </div>

    <!-- 禁用状态 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">禁用状态</h2>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip :content="longText" :disabled="true" />
      </div>
      <p class="text-sm text-gray-500">禁用 tooltip，即使文字溢出也不显示</p>
    </div>

    <!-- 使用插槽 -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">使用插槽</h2>

      <div class="w-64 border border-gray-300 p-4 bg-gray-50">
        <OverflowTooltip>
          <span class="text-purple-600">
            这是通过插槽传入的很长的文字内容，用来测试插槽功能
          </span>
        </OverflowTooltip>
      </div>
      <p class="text-sm text-gray-500">通过插槽传入内容</p>
    </div>
  </div>
</template>

<style scoped>
/* 示例页面样式 */
</style>
