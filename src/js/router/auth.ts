import { onMounted, onUnmounted } from 'vue';

import { event, EventNames } from '@/event';

export const handleUnauthorized = (callback: () => void) => {
  onMounted(() => {
    event.on(EventNames.Unauthorized, callback);

    onUnmounted(() => {
      event.off(EventNames.Unauthorized);
    });
  });
};
