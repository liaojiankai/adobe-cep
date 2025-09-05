import { defineStore } from 'pinia';
import { ref } from 'vue';

import {
  createPrediction,
  getPrediction,
  queryQueuePosition,
} from '@/services/model_server';
import { generateSeed, to } from '@/utils';
import { createPollingTaskPool } from '@/utils/polling-pool';

type State = 'queued' | 'running' | 'failed' | 'succeeded';
type Task = {
  uid: string;
  id?: string;
  createdAt: string;
  state: State;
  label: string;
  result?: string[];
  prompt?: string;
  seed?: number;
  reqData: Record<string, any>;
  index: number;
  max: number;
  isRandom: boolean;
  [KEY: string]: any;
};

const pool = createPollingTaskPool(5 * 1000);

const genPrediction = async (reqData: any, isRandom: boolean) => {
  const data = Object.assign({}, reqData);

  console.log('reqData: ', data);
  console.log('isRandom: ', isRandom);

  if (data.seed && !isRandom) {
    data.seed = generateSeed();
  }
  return await createPrediction({ input: data });
};

const next = async () => {
  const _nextTask = useTaskStore().getNext();
  console.log('_nextTask: ', _nextTask);

  if (_nextTask) {
    if (_nextTask!.max - 1 === _nextTask?.index) {
      pool.removeTask(_nextTask!.id as any);
      return;
    }
    const res = await genPrediction(_nextTask.reqData, _nextTask.isRandom);
    const id = res.prediction_id;
    const uid = _nextTask.uid;
    // useTaskStore().getPos(id);
    pool.addTask(res.prediction_id);
    useTaskStore().update({
      id,
      uid,
      state: 'running',
    });
  }
};

pool.setTaskCallback(async (taskId: string) => {
  const res = await getPrediction(taskId);
  useTaskStore().getPos(taskId);

  const taskStore = useTaskStore();
  const current = taskStore.findOne(taskId);

  console.log('res: ', res);

  if (res.status === 'succeeded') {
    if (!current) {
      return;
    }
    const { max = 1, index = 0 } = current;
    const result = current.result || [];
    if (max - index === 1) {
      taskStore.update({
        id: taskId,
        state: 'succeeded',
        result: [...result, ...(res.output as string[])],
        index: max - 1,
      });
      pool.removeTask(taskId);
      next();
    } else {
      const createRes = await genPrediction(current.reqData, current.isRandom);
      const id = res.prediction_id;
      const uid = current.uid;
      pool.clear();
      pool.addTask(createRes.prediction_id);
      taskStore.update({
        id,
        uid,
        state: 'running',
        result: [...result, ...(res.output as string[])],
        index: index + 1,
      });
    }
  } else if (res.status === 'failed') {
    pool.removeTask(taskId);
    if (!current) {
      return;
    }
    const { max = 1, index = 0 } = current;
    const result = current.result || [];

    if (index + 1 < max) {
      const createRes = await genPrediction(current.reqData, current.isRandom);
      const id = res.prediction_id;
      const uid = current.uid;
      pool.addTask(createRes.prediction_id);
      taskStore.update({
        id,
        uid,
        state: 'running',
        result: [...result, ''],
        index: index + 1,
      });
    } else {
      taskStore.update({
        id: taskId,
        state: 'failed',
        result: [...result, 'failed'],
        index: index + 1,
      });
      next();
      // taskStore.remove(taskId);
    }
  } else if (res.status === 'queued') {
    let _state: any = 'queued';
    console.log(current?.state === 'queued', current?.state);
    console.log(current);
    if (current!.index > 0) {
      _state = current?.state === 'queued' ? 'queued' : current?.state;
    }
    useTaskStore().update({
      id: taskId,
      state: 'running',
    });
  } else if (res.status === 'running') {
    useTaskStore().update({
      id: taskId,
      state: 'running',
    });
  } else {
    console.warn('未处理状态： ', res.status);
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
    getNext: () => Task | undefined;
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
      //     'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/d4614f2c-9ed5-4201-a67a-96b701906856.png',
      //     'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-03/6c185039-06fc-4dfe-89bd-b704b56a7894.png',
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
      // pool.addTask(taskId);
      const { isRunning } = pool.getStatus();
      if (!isRunning) {
        const createRes = await createPrediction({ input: data.reqData });
        const taskId = createRes.prediction_id;
        getPos(taskId);
        const res = await getPrediction(taskId);
        pool.addTask(taskId);

        queues.value = [
          {
            ...data,
            state: (res.status as State) || 'queued',
            id: taskId,
          },
          ...queues.value,
        ];
      } else {
        queues.value = [{ ...data, state: 'queued' }, ...queues.value];
      }
    };

    const getNext = () => {
      const hasRunning = queues.value.some(item => item.state === 'running');
      if (hasRunning) {
        return;
      }
      const queued = queues.value.filter(item => item.state === 'queued');

      if (queued.length) {
        return queued[queued.length - 1];
      }
    };

    const findOne = (id: string) => {
      return queues.value.find(item => (item.id = id));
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
      const index = queues.value.findIndex(item => item.id !== id);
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
      const nextTask = getNext();
      if (nextTask) {
        next();
      }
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
      getNext,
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
