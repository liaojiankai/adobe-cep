// Request adapter exports
import { IS_PROD, isCEPEnvironment } from '@/constants';

import { createProxy as createFetchProxy } from './fetch';
import { createProxy as createHttpProxy } from './http';

export const createRequest = (() => {

  if (isCEPEnvironment && IS_PROD) {
    console.log('run node server');
    return createHttpProxy;
  }
  console.log('run html fetch');
  return createFetchProxy;
})();
