import { bootstrap } from './bootstrap';

bootstrap()
  .then(() => {
    console.log('Application bootstrapped successfully');
  })
  .catch(error => {
    console.error('Bootstrap failed:', error);
  });
