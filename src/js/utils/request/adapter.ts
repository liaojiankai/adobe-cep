// Request adapter exports
// import { isCEPEnvironment } from '@/constants';

import { createProxy as createFetchProxy } from './fetch';
// import { createProxy as createHttpProxy } from './http';

export const createRequest = (() => {
  // if (isCEPEnvironment) {
  //   return createHttpProxy;
  // }
  return createFetchProxy;
})();
