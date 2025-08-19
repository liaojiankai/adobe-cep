type EventHandler<T = any> = (_data: T) => void;

type EventName = string | symbol;

type IEvents = Record<EventName, any>;

export class Emitter<Events extends IEvents> {
  private handlers: Map<keyof Events, Set<EventHandler>> = new Map();

  on<EventName extends keyof Events>(
    event: EventName,
    handler: EventHandler<Events[EventName]>
  ): void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
  }

  off<EventName extends keyof Events>(
    event: EventName,
    handler?: EventHandler<Events[EventName]>
  ): void {
    const handlers = this.handlers.get(event);
    if (handlers) {
      if (handler) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.handlers.delete(event);
        }
      } else {
        this.handlers.delete(event);
      }
    }
  }

  emit<EventName extends keyof Events>(
    event: EventName,
    data?: Events[EventName]
  ): void {
    const handlers = this.handlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  once<EventName extends keyof Events>(
    event: EventName,
    handler: EventHandler<Events[EventName]>
  ): void {
    const onceHandler = (data: Events[EventName]) => {
      handler(data);
      this.off(event, onceHandler);
    };
    this.on(event, onceHandler);
  }

  clear(): void {
    this.handlers.clear();
  }
}
