import { BASE_API_URL } from '@/constants';
import { event, EventNames } from '@/event';
import { useAuthStore } from '@/stores';
import { getToken } from '@/utils/auth';
import { combineURLs } from '@/utils/util';

import { createRequest } from './adapter';

const instance = createRequest({
  // headers: { token: getToken() },
  timeout: 5000,
});

export const request = async (options: any) => {
  const headers = { token: getToken(), ...(options?.headers ?? {}) };
  const { url = '', ...rest } = { ...options, headers };
  const fullUrl = combineURLs(BASE_API_URL, url);

  const response: any = await instance.request(fullUrl, rest);

  if (response.statusCode === 200) {
    return response.data?.data;
  } else if (response.statusCode === 401) {
    event.emit(EventNames.Unauthorized);
    // refreshToken();
    // location.reload();
  } else {
    console.error('Request failed:', response);
    throw new Error(response.data);
  }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const refreshToken = async () => {
  const authStore = useAuthStore();
  const account = useAuthStore().account;

  const { username, password } = account;

  const refresh = async () => {
    await authStore.login({ username, password });
  };

  return refresh;
};
