import { type App } from 'vue';

import { createComponentInstaller } from '@/utils/install';

import Business from './business';
import Forms from './form';
import Icon from './icon.vue';
import Image from './image.vue';
import Loading, { useVLoading } from './loading';
import OverflowTooltip from './overflow-tooltip.vue';

// 组件映射对象
const componentMap = {
  ...Forms,
  ...Business,
  Image,
  Icon,
  Loading,
  OverflowTooltip,
} as const;

// 默认导出所有组件（整体导入）
export default componentMap;

// 创建组件安装器实例
const installer = createComponentInstaller(componentMap);

// 导出安装函数
export const useComponent = installer.install;

export const useDirective = (app: App) => {
  useVLoading(app);
};

// 导出动态组件名代理
export const componentNames = installer.createComponentNamesProxy();

export * from './form';
export type { IconName } from './icon';
export { Icon, Image, OverflowTooltip };
