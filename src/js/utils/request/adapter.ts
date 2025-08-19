// Request adapter exports
import { createProxy as createFetchProxy } from './fetch';

import { createProxy as createHttpProxy } from './http';

import { isCEPEnvironment } from '@/constants';

export const createRequest = (() => {
  if (isCEPEnvironment) {
    return createHttpProxy;
  }
  return createFetchProxy;
})();
