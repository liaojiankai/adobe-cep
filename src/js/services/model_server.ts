import { request } from '@/utils/request';

export const createPrediction = (
  data: Record<string, any>
): Promise<{ prediction_id: string }> => {
  return request({
    url: '/private/prediction/create',
    method: 'POST',
    data,
  });
};

type PredictionRes = {
  input: Record<string, any>;
  logs: string;
  model_id: string;
  output: null | string[];
  predict_time: number;
  prediction_id: string;
  status: 'queued' | 'running' | 'cancelled' | 'succeeded' | 'failed';
  err_msg: string;
};
export const getPrediction = (predictionId: string): Promise<PredictionRes> => {
  // return mockQueryPrediction(predictionId);
  return request({
    url: '/private/prediction/query',
    method: 'GET',
    params: { predictionId },
  });
};

function sanitizeFilename(name: string) {
  return name.replace(/[^\w.-]/g, '_'); // 非字母数字下划线点号都替换
}
export const upload = (file: any): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('file', file, sanitizeFilename(file.name));
  return request({
    url: '/private/uploads',
    method: 'POST',
    data: formData,
  });
};

type ModalParam = {
  page?: string;
  page_size?: string;
  sort_field?: string;
  sort_order?: string;
  exact_categories: string[];
};
export const queryModels = (
  params: ModalParam
): Promise<Record<string, any>> => {
  return request({
    url: '/private/models/ai-design-search',
    method: 'POST',
    data: {
      page_size: 100,
      page: 1,
      ...params,
    },
  });
};

export const queryRoles = () => {
  return request({
    url: '/public/users/role',
  });
};

export const queryQueuePosition = (id: string) => {
  return request({
    url: `/private/prediction/queue_position/${id}`,
    method: 'get',
  });
};

export const cancelTask = (id: string) => {
  return request({
    url: `/private/prediction/cancel/${id}`,
    method: 'get',
  });
};
