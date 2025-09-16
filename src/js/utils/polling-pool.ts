type TaskCallback = (taskId: string) => Promise<void> | void;

export class PollingTaskPool {
  private pools: string[] = [];
  private isRunning: boolean = false;
  // eslint-disable-next-line no-undef
  private pollingTimer: NodeJS.Timeout | null = null;
  private defaultInterval: number = 1000; // 默认轮询间隔1秒
  private taskCallback: TaskCallback | null = null;

  constructor(defaultInterval: number = 1000) {
    this.defaultInterval = defaultInterval;
  }

  /**
   * 设置任务回调函数
   * @param callback 回调函数，用于执行任务逻辑
   */
  setTaskCallback(callback: TaskCallback): void {
    this.taskCallback = callback;
  }

  /**
   * 添加任务ID到池中
   */
  addTask(taskId: string): void {
    if (!this.pools.includes(taskId)) {
      const wasEmpty = this.pools.length === 0;
      this.pools.push(taskId);

      // 如果之前没有任务，现在添加了第一个任务，则自动开始轮询
      if (wasEmpty) {
        this.start();
      }
    }
  }

  /**
   * 移除指定任务ID
   */
  removeTask(taskId: string): boolean {
    const index = this.pools.indexOf(taskId);
    if (index > -1) {
      this.pools.splice(index, 1);

      // 如果没有任务了，自动停止轮询
      if (this.pools.length === 0) {
        this.stop();
      }

      return true;
    }
    return false;
  }

  /**
   * 获取所有任务ID
   */
  getAllTasks(): string[] {
    return [...this.pools];
  }

  /**
   * 获取任务池状态
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      taskCount: this.pools.length,
      currentTask: this.pools[0] || null,
      defaultInterval: this.defaultInterval,
    };
  }

  /**
   * 开始轮询（内部私有方法）
   */
  start(): void {
    if (this.isRunning || this.pools.length === 0) {
      return;
    }

    console.log('start');

    this.isRunning = true;

    // 只有当有任务时才开始轮询
    if (this.pools.length > 0) {
      this.scheduleNext();
    } else {
      console.log('没有任务，等待任务添加后开始轮询');
    }
  }

  /**
   * 停止轮询（内部私有方法）
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    console.log('stop');

    this.isRunning = false;
    if (this.pollingTimer) {
      clearTimeout(this.pollingTimer);
      this.pollingTimer = null;
    }
  }

  next(): void {
    console.log('next:after ', this.pools.length);
    if (this.isRunning) {
      this.stop();
      console.log('remove id: ', this.pools[0]);
      this.removeTask(this.pools[0]);
    }

    console.log('next:before ', this.pools.length);
    this.start();
  }

  /**
   * 调度下一个任务执行
   */
  private scheduleNext(): void {
    if (!this.isRunning) {
      return;
    }

    // 如果没有任务，停止轮询
    if (this.pools.length === 0) {
      console.log('没有任务，停止轮询');
      return;
    }

    this.pollingTimer = setTimeout(() => {
      this.executeFirstTask();
    }, this.defaultInterval);
  }

  /**
   * 执行第一个任务
   */
  private async executeFirstTask(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    if (this.pools.length === 0) {
      return;
    }

    if (!this.taskCallback) {
      this.scheduleNext();
      return;
    }

    const firstTaskId = this.pools[0];

    try {
      // 调用外部回调，执行任务逻辑
      await Promise.resolve(this.taskCallback(firstTaskId));
    } catch (error) {
      console.error(`Error executing task ${firstTaskId}:`, error);
    }

    // 继续调度下一次执行
    this.scheduleNext();
  }

  /**
   * 清空任务池
   */
  clear(): void {
    this.pools = [];
    // 清空任务后自动停止轮询
    this.stop();
  }

  shift() {
    this.pools.shift();
    if (this.pools.length === 0) {
      this.stop();
    }
  }
  splice() {
    this.pools.splice(1);
  }

  /**
   * 销毁任务池
   */
  destroy(): void {
    this.clear();
    this.taskCallback = null;
  }
}

// 使用示例和工厂函数
export const createPollingTaskPool = (
  defaultInterval?: number
): PollingTaskPool => {
  return new PollingTaskPool(defaultInterval);
};

export type { TaskCallback };
