/**
 * @description Declare event types for listening with listenTS() and dispatching with dispatchTS()
 */
export type EventTS = {
  myCustomEvent: {
    oneValue: string;
    anotherValue: number;
  };
};

export type LayerInfo = {
  index: number;
  name: string;
  visible: boolean;
  locked: boolean;
  typename: string;
};

export type ArtboardInfo = {
  index: number;
  name: string;
  rect: [number, number, number, number];
};
