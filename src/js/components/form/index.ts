import { createComponentInstaller } from '@/utils/install';

import ProgressBar from '../ProgressBar.vue';
import Checkbox from './checkbox.vue';
import Prompt from './prompt.vue';
import Select from './select.vue';
import Slider from './slider.vue';
import Switch from './switch.vue';
import Upload from './upload.vue';

// 导出单个组件（按需导入）
export { ProgressBar, Prompt, Select, Slider, Switch, Upload };

// 组件映射对象
const componentMap = {
  Switch,
  Slider,
  Prompt,
  ProgressBar,
  Upload,
  Select,
  Checkbox,
} as const;

// 默认导出所有组件（整体导入）
export default componentMap;

// 创建组件安装器实例
const installer = createComponentInstaller(componentMap);

// 导出安装函数
export const install = installer.install;

// 导出动态组件名代理
export const componentNames = installer.createComponentNamesProxy();
