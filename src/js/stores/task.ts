import { defineStore } from 'pinia';
import { ref } from 'vue';

import {
  cancelTask,
  getPrediction,
  queryQueuePosition,
} from '@/services/model_server';
import { to } from '@/utils';
import { createPollingTaskPool } from '@/utils/polling-pool';

export type State = 'queued' | 'running' | 'failed' | 'succeeded';
export type TaskResult = {
  src?: string; // 结果图片 URL 或 'failed'
  seed: number; // 对应的 seed
  err_msg?: string; // 错误信息（如果有的话）
  id: string;
};

export type Task = {
  uid: string;
  id?: string;
  createdAt: string;
  state: State;
  label: string;
  result: TaskResult[]; // 改为对象数组
  prompt?: string;
  seed?: number; // 当前任务使用的 seed
  reqData: Record<string, any>;
  index: number;
  max: number;
  predictTime: number;
  isRandom: boolean;
  [KEY: string]: any;
};

console.log('----------');

const pool = createPollingTaskPool(5 * 1000);

pool.setTaskCallback(async (taskId: string) => {
  const taskStore = useTaskStore();
  taskStore.getPos(taskId);
  const res = await getPrediction(taskId);

  console.log('res: ', res);

  if (taskId !== pool.getAllTasks()[0]) {
    return;
  }

  const current = { ...taskStore.queues[0], id: taskId };
  const { result } = current;

  if (!current) {
    pool.next();
    return;
  }
  const index = result.findIndex(item => item.id === taskId);

  if (index === -1) {
    pool.next();
    return;
  }

  if (res.status === 'running') {
    current.state = 'running';
    taskStore.update({ ...current });
    return;
  } else if (res.status === 'queued') {
    current.state = 'queued';
    taskStore.update({ ...current });
    return;
  }

  console.group(`taskId: ${taskId}`);
  console.log('getAllTasks().length: ', pool.getAllTasks());
  console.log('taskId: ', taskId);
  console.log('current: ', current);
  console.log('current.res', current.result);
  console.log('taskStore.queues[0]', current.id);

  console.groupEnd();

  if (res.status === 'succeeded') {
    pool.next();

    result[index].src = res.output![0];

    if (!pool.getStatus().isRunning) {
      current.state = 'succeeded';
    }
    current.index = current.index + 1;
    taskStore.update({ ...current, result });
  } else if (res.status === 'failed') {
    pool.next();

    result[index].src = 'failed';
    result[index].err_msg = res.err_msg || '生图失败';
    if (!pool.getStatus().isRunning) {
      current.state = 'succeeded';
    }
    const newIndex = current.index + 1;
    taskStore.update({ ...current, result, index: newIndex });
  } else {
    console.warn('未处理状态：', res.status);
    console.log(res);
  }
});

export const useTaskStore = defineStore(
  'task',
  (): {
    queues: Ref<Task[]>;
    pos: Ref<{ position: number; total: number }>;
    initTask: () => void;
    push: (data: Task) => Promise<void>;
    update: (
      data: Partial<Task> & (Pick<Task, 'id'> | Pick<Task, 'uid'>)
    ) => void;
    remove: (id: string) => void;
    getPos: (id: string) => Promise<void>;
    removePaddingTask: () => void;
    removeActiveTask: () => void;
    removeQueuedTask: () => void;
    clear: () => void;
  } => {
    // State
    const queues = ref<Task[]>([
      // {
      //   label: '线稿提取助手－无人物',
      //   createdAt: '2025-09-03 13:21:10',
      //   state: 'running',
      //   prompt: '',
      //   seed: 974777616,
      //   result: [
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/6c185039-06fc-4dfe-89bd-b704b56a7894.png',
      //       seed: 974777616,
      //       id: generateRequestId(),
      //     },
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/c1406963-841d-47f3-8c38-dcf189287048.png',
      //       seed: 974777616,
      //       id: generateRequestId(),
      //     },
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/c1406963-841d-47f3-8c38-dcf189287048.png',
      //       seed: 974777616,
      //       id: generateRequestId(),
      //     },
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/c1406963-841d-47f3-8c38-dcf189287048.png',
      //       seed: 974777616,
      //       id: generateRequestId(),
      //     },
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/c1406963-841d-47f3-8c38-dcf189287048.png',
      //       seed: 974777616,
      //       id: generateRequestId(),
      //     },
      //   ],
      //   reqData: {
      //     model_id: 'comfyui_extract-line-draft-no-people',
      //     origin_image:
      //       'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/c1406963-841d-47f3-8c38-dcf189287048.png',
      //     seed: 974777616,
      //   },
      //   uid: 'c4a70d59d8b9d4fbc9ddc1',
      //   index: 0,
      //   max: 1,
      //   isRandom: false,
      //   id: '6ba8d5331f75451f9b90ffba94a993fc',
      // },
    ]);
    const pos = ref({
      position: 0,
      total: 0,
    });

    // Getters

    onMounted(() => {
      // timer = setInterval(() => {
      const token = localStorage.getItem('token');
      if (!token) return;
      const { currentTask } = pool.getStatus();

      getPos(currentTask || '0');
      // }, 1000);
      // onUnmounted(() => {
      //   if (timer) {
      //     clearInterval(timer);
      //   }
      // });
    });

    // Actions
    const initTask = () => {
      const current = queues.value[0];
      if (!current) return;

      if (!['running', 'queued'].includes(current.state)) return;

      const tasks = current.result.filter(item => !item.src);
      tasks.forEach(item => {
        pool.addTask(item.id);
      });
      if (tasks[0]) {
        getPos(tasks[0].id);
      }
    };
    const getPos = async (id: string) => {
      const [err, res] = await to(queryQueuePosition(id));
      if (err) {
        pos.value.position = 0;
        pos.value.total = 0;
        return;
      }
      pos.value = res;
    };
    const push = async (data: Task) => {
      queues.value = [data, ...queues.value];
      data.result.forEach(item => {
        pool.addTask(item.id);
      });

      console.log('push: ', pool.getAllTasks());
    };

    const update = (
      data: Partial<Task> & (Pick<Task, 'id'> | Pick<Task, 'uid'>)
    ) => {
      const list = [...queues.value];
      const index = list.findIndex(
        item =>
          // (data.id && item.id === data.id) ||
          data.uid && item.uid === data.uid
      );
      const newItem = { ...list[index], ...data };
      if (index > -1) {
        queues.value[index] = newItem;
      }
    };
    const remove = (id: string) => {
      const index = queues.value.findIndex(item => item.id === id);
      if (index > -1) {
        queues.value.splice(index, 1);
      }
    };

    const removeActiveTask = async () => {
      const current = queues.value[0];
      if (!current) return;
      if (current.state !== 'running') {
        console.log('当前无激活任务');
        return;
      }
      const currentTask = pool.getStatus().currentTask;
      if (!currentTask) return;

      const index = current.result.findIndex(item => item.id === currentTask);
      if (index === -1) {
        return;
      }
      await cancelTask(currentTask);
      pool.next();
      if (index === current.result.length - 1) {
        if (!current.result.some(item => item.src)) {
          remove(currentTask);
        } else {
          update({ ...current, state: 'succeeded' });
        }
      } else {
        update({ ...current, max: current.max - 1, state: 'queued' });
      }
    };
    const removeQueuedTask = async () => {
      const current = queues.value[0];
      if (!current) return;
      if (!['queued', 'running'].includes(current.state)) {
        return;
      }
      const [firstTask, ...queueTasks] = pool.getAllTasks();
      queueTasks?.forEach(async id => {
        pool.removeTask(id);
        await cancelTask(id);
      });
      if (current.state === 'running') {
        update({
          ...current,
          max: current.max - queueTasks.length,
          state: 'running',
        });
        return;
      }
      await cancelTask(firstTask);
      pool.clear();
      const index = current.result.findIndex(item => item.id === firstTask);

      if (index === 0) {
        remove(firstTask);
      } else {
        update({ ...current, state: 'succeeded' });
      }
      getPos('0');
    };
    const removePaddingTask = () => {
      const current = queues.value[0];
      if (!current) return;
      if (!['queued', 'running'].includes(current.state)) {
        return;
      }
      const currentTask = pool.getStatus().currentTask;
      const tasks = pool.getAllTasks();

      pool.clear();
      tasks?.forEach(async id => {
        pool.removeTask(id);
        await cancelTask(id);
      });
      const index = current.result.findIndex(item => {
        console.log('item.id: ', item.id);
        console.log('currentTask: ', currentTask);
        return item.id === currentTask;
      });

      console.log('index: ', index);
      console.log('current :', current);
      if (index === 0) {
        remove(current.id!);
      } else {
        update({ ...current, state: 'succeeded' });
      }
      getPos('0');
      // const currentTask = pool.getStatus().currentTask;
      // if (!currentTask) return;
      // pool.removeTask(currentTask);

      // const { max } = current;
      // if (max === 1 || !current.result?.length) {
      //   remove(current.id!);
      //   return;
      // }

      // update({
      //   uid: current.uid,
      //   id: current.id,
      //   index: max - 1,
      //   state: 'succeeded',
      // });
      // getPos('0');
      // queues.value = queues.value.filter(
      //   item => !['running', 'queued'].includes(item.state)
      // );
      // pool.stop();
      // pool.clear();
    };

    const clear = () => {
      queues.value = [];
      pool.clear();
    };

    return {
      // State
      queues,
      pos,

      // Actions
      push,
      update,
      remove,
      clear,
      initTask,
      getPos,
      removePaddingTask,
      removeActiveTask,
      removeQueuedTask,
    };
  },
  {
    persist: {
      key: 'task',
      storage: localStorage,
    },
  }
);
