import { defineStore } from 'pinia';
import { ref } from 'vue';

import {
  createPrediction,
  getPrediction,
  queryQueuePosition,
} from '@/services/model_server';
import { generateRequestId, generateSeed, to } from '@/utils';
import { createPollingTaskPool } from '@/utils/polling-pool';

export type State = 'queued' | 'running' | 'failed' | 'succeeded';
export type TaskResult = {
  src: string; // 结果图片 URL 或 'failed'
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

const genPrediction = async (
  reqData: any,
  isRandom: boolean,
  isFirst: boolean = false
) => {
  const data = Object.assign({}, reqData);

  if (data.seed && !isRandom && !isFirst) {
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
const handleTaskSuccess = async (taskId: string, current: Task, res: any) => {
  const { max = 1, index = 0 } = current;
  const result = current.result || [];
  const currentSeed = current.seed || 0;
  // 构建新的结果对象，包含 src 和 seed
  const newResultItems: TaskResult[] = (res.output as string[]).map(
    (src: string) => ({
      id: generateRequestId(),
      src,
      seed: currentSeed,
    })
  );
  const newResult = [...result, ...newResultItems];
  const nextIndex = index + 1;

  // 检查是否完成所有任务
  if (nextIndex < max) {
    // 继续下一个任务 - 替换当前任务而不是添加新任务
    console.log('继续下一个任务: ');
    const createRes = await genPrediction(current.reqData, current.isRandom);
    const newTaskId = createRes.prediction_id;

    // 关键改动：先移除当前任务，再添加新任务
    pool.removeTask(taskId);
    pool.addTask(newTaskId);

    // 通过 uid 更新现有任务的 id 和状态
    useTaskStore().update({
      uid: current.uid, // 通过 uid 定位任务
      id: newTaskId, // 更新为新的任务 id
      state: 'queued', // 新任务初始为 queued，等待 callback 更新为 running
      result: newResult,
      seed: createRes.usedSeed,
      index: nextIndex,
    });
  } else {
    // 完成所有任务 - 移除当前任务并停止轮询
    pool.removeTask(taskId);
    pool.clear();
    useTaskStore().update({
      id: taskId,
      uid: current.uid,
      state: 'succeeded',
      result: newResult,
      index: nextIndex - 1, // 保持最后完成的index
    });
  }
};

// 处理任务失败状态
const handleTaskFailure = async (taskId: string, current: Task, res: any) => {
  const { max = 1, index = 0 } = current;
  const result = current.result || [];
  const currentSeed = current.seed || 0;
  // 构建失败结果对象
  const failedResult: TaskResult = {
    src: 'failed',
    seed: currentSeed,
    err_msg: res.err_msg || '生图失败',
    id: generateRequestId(),
  };
  const newResult = [...result, failedResult];
  const nextIndex = index + 1;

  if (nextIndex < max) {
    const createRes = await genPrediction(current.reqData, current.isRandom);
    const newTaskId = createRes.prediction_id;

    pool.removeTask(taskId);
    pool.addTask(newTaskId);
    useTaskStore().update({
      uid: current.uid,
      id: newTaskId,
      state: 'queued',
      result: newResult,
      seed: createRes.usedSeed,
      index: nextIndex,
    });
  } else {
    pool.removeTask(taskId);
    pool.clear();
    const hasSuccess = newResult.some(item => item.src !== 'failed');
    const finalState = hasSuccess ? 'succeeded' : 'failed';
    useTaskStore().update({
      // id: taskId,
      uid: current.uid,
      state: finalState,
      result: newResult,
      index: nextIndex - 1,
    });
  }
};

// 处理排队和运行状态
const handleTaskPending = (taskId: string) => {
  // 如果没有 current，通过 id 更新
  useTaskStore().update({ id: taskId, state: 'running' });
};

pool.setTaskCallback(async (taskId: string) => {
  useTaskStore().getPos(taskId);
  const res = await getPrediction(taskId);
  const current = useTaskStore().findOne(taskId);

  // 根据任务状态进行处理
  switch (res.status) {
    case 'succeeded':
      handleTaskSuccess(taskId, current!, res);
      break;

    case 'failed':
      handleTaskFailure(taskId, current!, res);
      break;

    case 'running':
      handleTaskPending(taskId);
      break;
    case 'queued':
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
    update: (
      data: Partial<Task> & (Pick<Task, 'id'> | Pick<Task, 'uid'>)
    ) => void;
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
      const createRes = await genPrediction(data.reqData, data.isRandom, true);
      const taskId = createRes.prediction_id;
      const usedSeed = createRes.usedSeed;

      getPos(taskId);
      pool.addTask(taskId);

      queues.value = [
        {
          ...data,
          state: 'queued', // 初始状态总是 queued
          id: taskId,
          seed: data.max === 1 ? data.seed : usedSeed, // 保存实际使用的 seed
          result: [], // 初始化结果数组
          index: 0, // 从第 0 次开始
        },
        ...queues.value,
      ];
    };

    // getNext函数不再需要，任务完全由callback管理

    const findOne = (id: string) => {
      console.log('findOne: ');
      console.log(id);
      console.log(queues.value);
      return queues.value.find(item => item.id === id);
    };

    const update = (
      data: Partial<Task> & (Pick<Task, 'id'> | Pick<Task, 'uid'>)
    ) => {
      const list = [...queues.value];
      const index = list.findIndex(
        item =>
          (data.id && item.id === data.id) ||
          (data.uid && item.uid === data.uid)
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
      if (!['queued', 'running'].includes(current.state)) {
        return;
      }
      const currentTask = pool.getStatus().currentTask;
      if (!currentTask) return;
      pool.removeTask(currentTask);
      const { max, index } = current;
      const nextIndex = index + 1;
      // 检查是否完成所有任务
      if (nextIndex < max) {
        // 继续下一个任务 - 替换当前任务而不是添加新任务
        console.log('继续下一个任务: ');
        const createRes = await genPrediction(
          current.reqData,
          current.isRandom
        );
        const newTaskId = createRes.prediction_id;

        // 关键改动：先移除当前任务，再添加新任务
        pool.removeTask(currentTask);
        pool.addTask(newTaskId);

        // 通过 uid 更新现有任务的 id 和状态
        update({
          uid: current.uid, // 通过 uid 定位任务
          id: newTaskId, // 更新为新的任务 id
          state: 'queued', // 新任务初始为 queued，等待 callback 更新为 running
          seed: createRes.usedSeed,
          index: nextIndex,
        });
      } else {
        if (max === 1) {
          remove(current.id!);
          getPos('0');
          return;
        }
        update({
          uid: current.uid,
          id: current.id,
          state: 'succeeded',
          index: nextIndex,
        });
      }

      // const index = queues.value.findIndex(item => item.state === 'running');
      // if (index > -1) {
      //   const task = queues.value[index];
      //   if (task.id) {
      //     pool.removeTask(task.id);
      //   }
      //   queues.value.splice(index, 1);
      // }
      // 任务管理现在完全由callback处理，不需要手动触发next
    };
    const removeQueuedTask = async () => {
      const current = queues.value[0];
      if (!current) return;
      if (!['queued', 'running'].includes(current.state)) {
        return;
      }
      const currentTask = pool.getStatus().currentTask;
      if (!currentTask) return;
      const { max } = current;

      if (current.state === 'queued') {
        pool.removeTask(currentTask);
        getPos('0');

        if (!current.result?.length) {
          remove(current.id!);
          return;
        } else {
          update({
            uid: current.uid,
            id: current.id,
            index: current.max - 1,
            state: 'succeeded',
          });
        }
      }
      if (max === 1) {
        remove(current.id!);
        return;
      }
      update({
        uid: current.uid,
        id: current.id,
        index: current.max - 1,
      });

      // update({
      //   uid: current.uid, // 通过 uid 定位任务
      //   state: 'queued', // 新任务初始为 queued，等待 callback 更新为 running
      //   seed: createRes.usedSeed,
      //   index: nextIndex,
      // });
      // queues.value = queues.value.filter(item => item.state !== 'queued');
      // pool.stop();
      // pool.clear();
    };
    const removePaddingTask = () => {
      const current = queues.value[0];
      if (!current) return;
      if (!['queued', 'running'].includes(current.state)) {
        return;
      }
      const currentTask = pool.getStatus().currentTask;
      if (!currentTask) return;
      pool.removeTask(currentTask);

      const { max } = current;
      if (max === 1 || !current.result?.length) {
        remove(current.id!);
        return;
      }

      update({
        uid: current.uid,
        id: current.id,
        index: max - 1,
        state: 'succeeded',
      });
      getPos('0');
      // queues.value = queues.value.filter(
      //   item => !['running', 'queued'].includes(item.state)
      // );
      // pool.stop();
      // pool.clear();
    };

    const clear = () => {
      queues.value = [];
      pool.stop();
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
