import { defineStore } from 'pinia';
import { ref } from 'vue';

import {
  createPrediction,
  getPrediction,
  queryQueuePosition,
} from '@/services/model_server';
import { to } from '@/utils';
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
    useTaskStore().getPos(id);
    pool.addTask(res.prediction_id);
    console.log('update next: ', id, uid);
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
  () => {
    // State
    const queues = ref<Task[]>([]);
    const pos = ref({
      position: 0,
      total: 0,
    });

    // Getters
    // onMounted(() => {
    //   setInterval(() => {
    //     const token = localStorage.getItem('token');
    //     if (!token) return;
    //     const { currentTask } = pool.getStatus();

    //     getPos(currentTask || '0');
    //   }, 2000);
    // });

    // Actions
    const getPos = async (id: string) => {
      const [err, res] = await to(queryQueuePosition(id));
      if (err) return;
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

    return {
      // State
      queues,
      pos,

      // Actions
      push,
      update,
      remove,
      getNext,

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
