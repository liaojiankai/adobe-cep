<template>
  <div class="progress-container">
    <div class="progress-info">
      <span class="progress-label">{{ label }}</span>
      <span class="progress-percentage">{{ Math.round(progress) }}%</span>
    </div>
    <div class="progress-bar">
      <div 
        class="progress-fill" 
        :style="{ width: `${progress}%` }"
        :class="{ 'progress-success': status === 'succeeded', 'progress-failed': status === 'failed' }"
      ></div>
    </div>
    <div class="progress-status">
      <span v-if="status === 'pending'" class="status-pending">等待中</span>
      <span v-else-if="status === 'running'" class="status-running">生成中</span>
      <span v-else-if="status === 'succeeded'" class="status-success">完成</span>
      <span v-else-if="status === 'failed'" class="status-failed">失败</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  label: string;
  progress: number;
  status: 'pending' | 'running' | 'succeeded' | 'failed';
}

defineProps<Props>();
</script>

<style lang="scss" scoped>
.progress-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--line-3);
  border-radius: 8px;
  background: var(--fill-1);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-label {
  font-size: 14px;
  color: var(--text-1);
  font-weight: 500;
}

.progress-percentage {
  font-size: 12px;
  color: var(--text-2);
  font-weight: 600;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--fill-3);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--brand-1), var(--brand-2));
  border-radius: 4px;
  transition: width 0.3s ease;
  
  &.progress-success {
    background: linear-gradient(90deg, var(--success-1), var(--success-2));
  }
  
  &.progress-failed {
    background: linear-gradient(90deg, var(--danger-1), var(--danger-2));
  }
}

.progress-status {
  display: flex;
  justify-content: center;
}

.status-pending {
  color: var(--text-3);
  font-size: 12px;
}

.status-running {
  color: var(--brand-1);
  font-size: 12px;
  font-weight: 500;
}

.status-success {
  color: var(--success-1);
  font-size: 12px;
  font-weight: 500;
}

.status-failed {
  color: var(--danger-1);
  font-size: 12px;
  font-weight: 500;
}
</style>
