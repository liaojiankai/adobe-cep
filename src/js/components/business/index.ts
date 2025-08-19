import { createComponentInstaller } from '@/utils/install';

import Empty from './empty.vue';

// 组件映射对象
const componentMap = {
  Empty,
} as const;

// 默认导出所有组件（整体导入）
export default componentMap;

// 创建组件安装器实例
const installer = createComponentInstaller(componentMap);

// 导出安装函数
export const install = installer.install;

// 导出动态组件名代理
export const componentNames = installer.createComponentNamesProxy();

export { Empty };
