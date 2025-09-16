const res = {
  err_msg: '',
  input: {
    model_id: 'comfyui_easy-test',
    origin_image:
      'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-16/bc816837-b45e-455f-8d00-51ab3bacf15b.png',
    workflow_id: 'comfyui_easy-test',
  },
  logs: '',
  model_id: 'comfyui_easy-test',
  output: null,
  predict_time: 0,
  prediction_id: '2bffd0e792624fbd9b688d0f8cc9a5d2',
  status: 'queued',
};

//  'queued' | 'running' | 'failed' | 'succeeded';
const statusMap = ['queued', 'running', 'succeeded'];

let i = 0;
export const mockQueryPrediction = async (
  taskId: string
): Promise<{
  input: Record<string, any>;
  logs: string;
  model_id: string;
  output: null | string[];
  predict_time: number;
  prediction_id: string;
  status: 'queued' | 'running' | 'cancelled' | 'succeeded' | 'failed';
  err_msg: string;
}> => {
  const statusIndex = i % 3;
  const status: any = statusMap[statusIndex];

  i++; // 递增计数器

  // 当状态为 succeeded 时，返回 output 数组
  const output =
    status === 'succeeded'
      ? [
          'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-16/bc816837-b45e-455f-8d00-51ab3bacf15b.png',
        ]
      : null;

  return Object.assign({}, res, {
    prediction_id: taskId,
    status: status,
    output: output,
  });
};
