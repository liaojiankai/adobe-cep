// import { getPrediction } from './services/model_server';
// import { createPollingTaskPool } from './utils/polling-pool';

// // import { useTaskStore } from './stores/task';

// // 创建轮询池实例，每3秒执行一次
// const taskPool = createPollingTaskPool(3 * 1000);

// taskPool.setTaskCallback(async (taskId: string) => {
//   console.log('taskId:', taskId);
//   const res = await getPrediction(taskId);
//   console.log(res);

//   if (res.status === 'succeeded') {
//     // const result = await Promise.all(
//     //   res.output!.map(async (url: string) => {
//     //     const local = await downloadImage(url);
//     //     return { local, url };
//     //   })
//     // );
//     console.log('result:', res.output);

//     // useTaskStore.getState().patchUpdateImage(taskId, result);
//     // useTaskStore.setState({})
//     // await taskStore.patchUpdateImage(taskId, result)
//   }

//   if (!['running', 'queued'].includes(res.status)) {
//     task.removeTask(taskId);
//   }
// });

// export const task = taskPool;
