const modules = import.meta.glob('../assets/images/*.png', { eager: true });

// 静态定义图标类型，确保 TypeScript 智能提示
export type IconName =
  | 'Down'
  | 'Magic'
  | 'MagicGray'
  | 'Question'
  | 'Right'
  | 'Upload'
  | 'Down2'
  | 'Forbid'
  | 'More'
  | 'Gou'
  | 'Random'
  | 'ImageLoading'
  | 'Doc'
  | 'Group'
  | 'Closed'
  | 'Check'
  | 'Minus'
  | 'Refresh'
  | 'Clock'
  | 'More2'
  | 'Random2';

// 导出格式化后的图标对象
export const Icons = Object.entries(modules).reduce(
  (acc, [path, module]) => {
    const fileName = path.split('/').pop()?.replace('.png', '') || '';
    const iconName = fileName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');

    acc[iconName as IconName] = (module as { default: string }).default;
    return acc;
  },
  {} as Record<IconName, string>
);
