import { defineStore } from 'pinia';
import { ref } from 'vue';

import { getPrediction } from '@/services/model_server';
import { createPollingTaskPool } from '@/utils/polling-pool';

type State = 'queued' | 'running' | 'failed' | 'succeeded';
type Task = {
  id: string;
  createdAt: string;
  state: State;
  label: string;
  result?: string[];
  prompt?: string;
  seed?: number;
  [KEY: string]: any;
};

const pool = createPollingTaskPool(10 * 1000);

const next = () => {
  const _nextTask = useTaskStore().getNext();
  if (_nextTask) {
    pool.addTask(_nextTask.id);
    useTaskStore().update({
      id: _nextTask.id,
      state: 'running',
    });
  }
};

pool.setTaskCallback(async (taskId: string) => {
  console.log('taskId:', taskId);
  const res = await getPrediction(taskId);
  console.log(res);

  if (res.status === 'succeeded') {
    // const result = await Promise.all(
    //   res.output!.map(async (url: string) => {
    //     const local = await downloadImage(url);
    //     return { local, url };
    //   })
    // );
    useTaskStore().update({
      id: taskId,
      state: 'succeeded',
      result: res.output as string[],
    });
    console.log('result:', res.output);
    pool.removeTask(taskId);
    next();

    // useTaskStore.getState().patchUpdateImage(taskId, result);
    // useTaskStore.setState({})
    // await taskStore.patchUpdateImage(taskId, result)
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
      const taskId = data.id;
      const res = await getPrediction(taskId);
      console.log(taskId, res);
      // pool.addTask(taskId);
      pool.getStatus();
      queues.value.unshift({ ...data, state: res.status as State });
    };
    const pop = () => {
      queues.value.pop();
    };

    const shift = () => {
      queues.value.shift();
    };

    const retentionInProgress = () => {
      queues.value.splice(1);
    };

    const getNext = () => {
      return queues.value.filter(item => item.state === 'queued')[0];
    };

    const update = (data: Partial<Task> & Pick<Task, 'id'>) => {
      const list = [...queues.value];
      const index = list.findIndex(item => item.id === data.id);
      const newItem = { ...list[index], ...data };
      if (index > -1) {
        queues.value[index] = newItem;
      }

      console.log('index: ', index);
      console.log('new: ', newItem);
    };
    const remove = (id: string) => {
      queues.value = queues.value.filter(item => item.id !== id);
    };

    return {
      // State
      queues,

      // Actions
      push,
      pop,
      shift,
      retentionInProgress,
      update,
      remove,
      getNext,
    };
  },
  {
    persist: {
      key: 'task',
      storage: localStorage,
    },
  }
);
