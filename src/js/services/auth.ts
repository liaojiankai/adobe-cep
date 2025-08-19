import { request } from '@/utils/request';

export type SigninData = {
  username: string;
  password: string;
};

export type SigninRes = Record<string, any> & {
  api: string;
};
export const signin = async (params: SigninData): Promise<SigninRes> => {
  return request({
    url: '/public/users/login',
    method: 'get',
    params,
  });
};
