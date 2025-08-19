import { Emitter } from '@/utils';

export const EventNames = {
  Unauthorized: Symbol('Unauthorized'),
} as const;

type Events = {
  [K in keyof typeof EventNames as (typeof EventNames)[K]]: void;
};

export const event = new Emitter<Events>();
