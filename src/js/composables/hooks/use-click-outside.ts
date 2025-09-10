export interface UseClickOutsideOptions {
  /**
   * 事件类型
   * @default 'click'
   */
  event?: 'click' | 'pointerdown' | 'mousedown';
  /**
   * 是否在捕获阶段监听事件
   * @default true
   */
  capture?: boolean;
  /**
   * 是否忽略触摸事件
   * @default false
   */
  ignoreTouchEvents?: boolean;
  /**
   * 要忽略的DOM元素或选择器
   * 点击这些元素时不会触发外部点击事件
   */
  ignore?:
    | string
    | HTMLElement
    | (string | HTMLElement)[]
    | Ref<HTMLElement | null | undefined>;
}

export type UseClickOutsideHandler = (event: Event) => void;

/**
 * 监听元素外部点击事件
 * @param target 目标元素或元素引用
 * @param handler 点击外部时的回调函数
 * @param options 配置选项
 *
 * @example
 * ```ts
 * // 基本使用 - 默认监听 click 事件
 * useClickOutside(targetRef, () => console.log('点击了外部'));
 *
 * // 忽略特定元素
 * useClickOutside(targetRef, handler, {
 *   ignore: '.ignore-click'  // 忽略所有 .ignore-click 类的元素
 * });
 *
 * // 忽略多个元素并自定义事件类型
 * useClickOutside(targetRef, handler, {
 *   event: 'mousedown',  // 可选：使用其他事件类型
 *   ignore: ['.btn', document.querySelector('.modal'), ignoreRef]
 * });
 * ```
 */
export function useClickOutside(
  target: Ref<HTMLElement | null | undefined> | HTMLElement | null | undefined,
  handler: UseClickOutsideHandler,
  options: UseClickOutsideOptions = {}
) {
  const {
    event = 'click',
    capture = true,
    ignoreTouchEvents = false,
    ignore,
  } = options;

  let isTouch = false;

  const onTouchStart = () => {
    isTouch = true;
  };

  /**
   * 检查事件目标是否应该被忽略
   */
  const shouldIgnore = (event: Event): boolean => {
    if (!ignore) return false;

    const eventTarget = event.target as HTMLElement;
    const composedPath = event.composedPath() as HTMLElement[];

    // 转换为数组进行统一处理
    const ignoreList = Array.isArray(ignore) ? ignore : [ignore];

    return ignoreList.some(item => {
      // 处理字符串选择器
      if (typeof item === 'string') {
        // 检查事件目标本身是否匹配选择器
        if (eventTarget.matches?.(item)) return true;
        // 检查事件路径中是否有元素匹配选择器
        return composedPath.some(el => el.matches?.(item));
      }

      // 处理 Ref 类型
      if (typeof item === 'object' && 'value' in item) {
        const element = unref(item);
        if (!element) return false;
        return element === eventTarget || composedPath.includes(element);
      }

      // 处理 HTMLElement
      if (item instanceof HTMLElement) {
        return item === eventTarget || composedPath.includes(item);
      }

      return false;
    });
  };

  const onEvent = (e: Event) => {
    if (ignoreTouchEvents && isTouch) {
      isTouch = false;
      return;
    }

    // 检查是否应该忽略此事件
    if (shouldIgnore(e)) {
      return;
    }

    const element = unref(target);
    if (
      !element ||
      element === e.target ||
      e.composedPath().includes(element)
    ) {
      return;
    }

    handler(e);
  };

  // 在客户端环境中才添加事件监听器
  if (typeof window !== 'undefined') {
    onMounted(() => {
      if (ignoreTouchEvents) {
        document.addEventListener('touchstart', onTouchStart, {
          passive: true,
        });
      }
      document.addEventListener(event, onEvent, capture);
    });

    onUnmounted(() => {
      if (ignoreTouchEvents) {
        document.removeEventListener('touchstart', onTouchStart);
      }
      document.removeEventListener(event, onEvent, capture);
    });
  }

  return {
    /**
     * 停止监听点击外部事件
     */
    stop() {
      if (ignoreTouchEvents) {
        document.removeEventListener('touchstart', onTouchStart);
      }
      document.removeEventListener(event, onEvent, capture);
    },
  };
}
