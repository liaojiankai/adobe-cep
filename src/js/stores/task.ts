import { defineStore } from 'pinia';
import { ref } from 'vue';

import { createPrediction, getPrediction } from '@/services/model_server';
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
  [KEY: string]: any;
};

const pool = createPollingTaskPool(10 * 1000);

const next = async () => {
  const _nextTask = useTaskStore().getNext();

  console.log('next task: ', _nextTask);
  if (_nextTask) {
    const res = await createPrediction({ input: _nextTask.reqData });
    const id = res.prediction_id;
    const uid = _nextTask.uid;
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
  console.log('task status: ', res.status);
  if (res.status === 'succeeded') {
    useTaskStore().update({
      id: taskId,
      state: 'succeeded',
      result: res.output as string[],
    });
    pool.removeTask(taskId);
    next();
  } else if (res.status === 'failed') {
    pool.removeTask(taskId);
    useTaskStore().remove(taskId);
    next();
  } else if (res.status === 'queued') {
    useTaskStore().update({
      id: taskId,
      state: 'queued',
    });
  } else if (res.status === 'running') {
    console.log('running');
  } else {
    console.warn('未处理状态： ', res.status);
  }
});

export const useTaskStore = defineStore(
  'task',
  () => {
    // State
    const queues = ref<Task[]>([]);

    // Getters

    // Actions
    const push = async (data: Task) => {
      // pool.addTask(taskId);
      const { isRunning } = pool.getStatus();
      if (!isRunning) {
        const createRes = await createPrediction({ input: data.reqData });
        const taskId = createRes.prediction_id;
        const res = await getPrediction(taskId);
        pool.addTask(taskId);

        queues.value.unshift({
          ...data,
          state: (res.status as State) || 'queued',
          id: taskId,
        });
      } else {
        queues.value.unshift({
          ...data,
          state: 'queued',
        });
      }
    };

    const getNext = () => {
      const queued = queues.value.filter(item => item.state === 'queued');

      if (queued.length) {
        return queued[queued.length - 1];
      }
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
      console.log('update: index', index);
    };
    const remove = (id: string) => {
      queues.value = queues.value.filter(item => item.id !== id);
    };

    const removeActiveTask = () => {
      queues.value = queues.value.filter(item => item.state !== 'running');
      const nextTask = getNext();
      if (nextTask) {
        pool.removeTask(nextTask.id!);
        remove(nextTask.id!);
      }
    };
    const removeQueuedTask = () => {
      queues.value = queues.value.filter(item => item.state !== 'queued');
    };
    const removePaddingTask = () => {
      queues.value = queues.value.filter(item =>
        ['running', 'queued'].includes(item.state)
      );
      pool.stop();
      pool.clear();
    };

    return {
      // State
      queues,

      // Actions
      push,
      update,
      remove,
      getNext,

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
