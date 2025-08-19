import { createRouterGuard } from './guard';
import router from './routes';

export const createRouter = (app: any) => {
  app.use(router);
  createRouterGuard(router);
};
