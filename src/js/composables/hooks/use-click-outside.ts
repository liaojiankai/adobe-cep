export interface UseClickOutsideOptions {
  /**
   * 事件类型
   * @default 'pointerdown'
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
}

export type UseClickOutsideHandler = (event: Event) => void;

/**
 * 监听元素外部点击事件
 * @param target 目标元素或元素引用
 * @param handler 点击外部时的回调函数
 * @param options 配置选项
 */
export function useClickOutside(
  target: Ref<HTMLElement | null | undefined> | HTMLElement | null | undefined,
  handler: UseClickOutsideHandler,
  options: UseClickOutsideOptions = {}
) {
  const {
    event = 'pointerdown',
    capture = true,
    ignoreTouchEvents = false,
  } = options;

  let isTouch = false;

  const onTouchStart = () => {
    isTouch = true;
  };

  const onPointerDown = (e: Event) => {
    if (ignoreTouchEvents && isTouch) {
      isTouch = false;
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
      document.addEventListener(event, onPointerDown, capture);
    });

    onUnmounted(() => {
      if (ignoreTouchEvents) {
        document.removeEventListener('touchstart', onTouchStart);
      }
      document.removeEventListener(event, onPointerDown, capture);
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
      document.removeEventListener(event, onPointerDown, capture);
    },
  };
}
