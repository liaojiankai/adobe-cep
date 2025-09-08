import { defineStore } from 'pinia';
import { ref } from 'vue';

import {
  createPrediction,
  getPrediction,
  queryQueuePosition,
} from '@/services/model_server';
import { generateSeed, to } from '@/utils';
import { createPollingTaskPool } from '@/utils/polling-pool';

export type State = 'queued' | 'running' | 'failed' | 'succeeded';
export type TaskResult = {
  src: string; // 结果图片 URL 或 'failed'
  seed: number; // 对应的 seed
  err_msg?: string; // 错误信息（如果有的话）
};

export type Task = {
  uid: string;
  id?: string;
  createdAt: string;
  state: State;
  label: string;
  result?: TaskResult[]; // 改为对象数组
  prompt?: string;
  seed?: number; // 当前任务使用的 seed
  reqData: Record<string, any>;
  index: number;
  max: number;
  isRandom: boolean;
  [KEY: string]: any;
};

const pool = createPollingTaskPool(5 * 1000);

const genPrediction = async (reqData: any, isRandom: boolean) => {
  const data = Object.assign({}, reqData);

  if (data.seed && !isRandom) {
    data.seed = generateSeed();
  }

  const prediction = await createPrediction({ input: data });

  return {
    ...prediction,
    usedSeed: data.seed, // 返回实际使用的 seed
  };
};

// next函数不再需要，任务管理完全由callback处理

// 处理任务成功状态
const handleTaskSuccess = async (
  taskId: string,
  current: Task,
  res: any,
  taskStore: any
) => {
  const { max = 1, index = 0 } = current;
  const result = current.result || [];
  const currentSeed = current.seed || 0;

  // 构建新的结果对象，包含 src 和 seed
  const newResultItems: TaskResult[] = (res.output as string[]).map(
    (src: string) => ({
      src,
      seed: currentSeed,
    })
  );

  const newResult = [...result, ...newResultItems];

  const nextIndex = index + 1;

  // 检查是否完成所有任务
  if (nextIndex >= max) {
    // 完成所有任务
    taskStore.update({
      id: taskId,
      state: 'succeeded',
      result: newResult,
      index: nextIndex - 1, // 保持最后完成的index
    });
    pool.clear();
  } else {
    // 继续下一个任务
    pool.clear(); // 先移除当前任务
    const createRes = await genPrediction(current.reqData, current.isRandom);
    const newTaskId = createRes.prediction_id;
    pool.addTask(newTaskId);

    taskStore.update({
      id: newTaskId,
      uid: current.uid,
      state: 'running',
      result: newResult,
      seed: createRes.usedSeed,
      index: nextIndex,
    });
  }
};

// 处理任务失败状态
const handleTaskFailure = async (
  taskId: string,
  current: Task,
  res: any,
  taskStore: any
) => {
  const { max = 1, index = 0 } = current;
  const result = current.result || [];
  const currentSeed = current.seed || 0;

  // 构建失败结果对象
  const failedResult: TaskResult = {
    src: 'failed',
    seed: currentSeed,
    err_msg: res.err_msg || '任务执行失败', // 从响应中获取错误信息
  };

  const newResult = [...result, failedResult];
  const nextIndex = index + 1;

  if (nextIndex < max) {
    // 继续尝试下一个任务
    pool.clear(); // 先移除当前任务
    const createRes = await genPrediction(current.reqData, current.isRandom);
    const newTaskId = createRes.prediction_id;
    pool.addTask(newTaskId);

    taskStore.update({
      id: newTaskId,
      uid: current.uid,
      state: 'running', // 新任务初始为 queued，等待 callback 更新为 running
      result: newResult,
      seed: createRes.usedSeed,
      index: nextIndex,
    });
  } else {
    // 所有任务都执行完了，根据结果决定最终状态
    const hasSuccess = newResult.some(item => item.src !== 'failed');
    const finalState = hasSuccess ? 'succeeded' : 'failed';

    taskStore.update({
      id: taskId,
      state: finalState,
      result: newResult,
      index: nextIndex - 1,
    });
    pool.clear();
  }
};

// 处理排队和运行状态
const handleTaskPending = (
  taskId: string,
  current: Task | undefined,
  status: string,
  taskStore: any
) => {
  if (status === 'queued') {
    const state =
      current && current.index > 0
        ? current.state === 'queued'
          ? 'queued'
          : current.state
        : 'queued';

    taskStore.update({
      id: taskId,
      state,
    });
  } else if (status === 'running') {
    taskStore.update({
      id: taskId,
      state: 'running',
    });
  }
};

pool.setTaskCallback(async (taskId: string) => {
  const res = await getPrediction(taskId);
  const taskStore = useTaskStore();

  // 更新队列位置
  taskStore.getPos(taskId);

  const current = taskStore.findOne(taskId);

  // 根据任务状态进行处理
  switch (res.status) {
    case 'succeeded':
      if (current) {
        await handleTaskSuccess(taskId, current, res, taskStore);
      }
      break;

    case 'failed':
      if (current) {
        await handleTaskFailure(taskId, current, res, taskStore);
      }
      break;

    case 'queued':
    case 'running':
      handleTaskPending(taskId, current, res.status, taskStore);
      break;

    default:
      console.warn('未处理状态：', res.status);
  }
});

export const useTaskStore = defineStore(
  'task',
  (): {
    queues: Ref<Task[]>;
    pos: Ref<{ position: number; total: number }>;
    push: (data: Task) => Promise<void>;
    update: (data: Partial<Task> & Pick<Task, 'id'>) => void;
    remove: (id: string) => void;
    getPos: (id: string) => Promise<void>;
    removePaddingTask: () => void;
    removeActiveTask: () => void;
    removeQueuedTask: () => void;
    findOne: (id: string) => Task | undefined;
    clear: () => void;
  } => {
    // State
    const queues = ref<Task[]>([
      // {
      //   label: '线稿提取助手－无人物',
      //   createdAt: '2025-09-03 13:21:10',
      //   state: 'succeeded',
      //   prompt: '',
      //   seed: 974777616,
      //   result: [
      //     {
      //       src: 'failed',
      //       seed: 974777616,
      //       err_msg: '任务执行失败',
      //     },
      //     {
      //       src: 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/6c185039-06fc-4dfe-89bd-b704b56a7894.png',
      //       seed: 974777616,
      //     },
      //     {
      //       src: 'failed',
      //       seed: 974777616,
      //       err_msg: '任务执行失败',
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
      // 创建第一个任务
      const createRes = await genPrediction(data.reqData, data.isRandom);
      const taskId = createRes.prediction_id;
      const usedSeed = createRes.usedSeed;

      getPos(taskId);
      pool.addTask(taskId);

      queues.value = [
        {
          ...data,
          state: 'queued', // 初始状态总是 queued
          id: taskId,
          seed: usedSeed, // 保存实际使用的 seed
          result: [], // 初始化结果数组
          index: 0, // 从第 0 次开始
        },
        ...queues.value,
      ];
    };

    // getNext函数不再需要，任务完全由callback管理

    const findOne = (id: string) => {
      return queues.value.find(item => item.id === id);
    };

    const update = (data: Partial<Task> & Pick<Task, 'id'>) => {
      const list = [...queues.value];
      const index = list.findIndex(
        item => item.id === data.id || item.uid === data.uid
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

    const removeActiveTask = () => {
      const index = queues.value.findIndex(item => item.state === 'running');

      if (index > -1) {
        const task = queues.value[index];
        if (task.id) {
          pool.removeTask(task.id);
        }
        queues.value.splice(index, 1);
      }
      // 任务管理现在完全由callback处理，不需要手动触发next
    };
    const removeQueuedTask = () => {
      queues.value = queues.value.filter(item => item.state !== 'queued');
    };
    const removePaddingTask = () => {
      queues.value = queues.value.filter(
        item => !['running', 'queued'].includes(item.state)
      );
      pool.stop();
      pool.clear();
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
      findOne,
      clear,

      getPos,
      removePaddingTask,
      removeActiveTask,
      removeQueuedTask,
    };
  },
  {
    // persist: {
    //   key: 'task',
    //   storage: localStorage,
    // },
  }
);
