import { evalTS } from '@lib/utils/bolt';
import { ArtboardInfo, LayerInfo } from '@shared/universals';

export type { ArtboardInfo, LayerInfo };

export const getArtboards = (): Promise<ArtboardInfo[]> => {
  return evalTS('getArtboards');
};

export const getLayers = (): Promise<LayerInfo[]> => {
  return evalTS('getLayersTree');
};

export const getPNG = (layerIndex: number, fileName: string) => {
  return evalTS('getPNG', layerIndex, fileName);
};

export const useImageInAdobe = (localUrl: string) => {
  return evalTS('createTemplateLayerAndPlaceImage', localUrl);
};

export const createTemplateLayerAndPlaceImage = (localUrl: string) => {
  return evalTS('placeImage', localUrl);
};

export const getSelectionToPNG = async () => {
  const res = await evalTS('exportSelectionToPNG', 'aaaaaaselect');
  console.log('res: ', res);
};

// export const getCanvasMainImage = (fileName: string) => {
//   return evalTS('getCanvasMainImage', fileName);
// };
