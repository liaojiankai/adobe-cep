import { evalTS } from '@lib/utils/bolt';
import { ArtboardInfo, LayerInfo } from '@shared/universals';

import { EXP_FOLDER, getFilePath } from '@/constants';

export type { ArtboardInfo, LayerInfo };

export const getArtboards = (): Promise<ArtboardInfo[]> => {
  return evalTS('getArtboards');
};

export const getLayers = (): Promise<LayerInfo[]> => {
  return evalTS('getLayersTree');
};

export const getPNG = (layerIndex: number, fileName: string) => {
  const _fileName = getFilePath(EXP_FOLDER, fileName);
  return evalTS('getPNG', layerIndex, _fileName);
};

export const useImageInAdobe = (localUrl: string, id: string) => {
  return evalTS('createTemplateLayerAndPlaceImage', localUrl, id);
};

// export const createTemplateLayerAndPlaceImage = (localUrl: string) => {
//   return evalTS('placeImage', localUrl);
// };

export const getSelectionToPNG = async () => {
  return evalTS('exportSelectionToPNG', 'aaaaaaselect');
};

export const delTemplateLayer = () => {
  return evalTS('delTemplateLayer');
};

export const placedImage = (localUrl: string) => {
  return evalTS('placedImage', localUrl);
};

// export const getCanvasMainImage = (fileName: string) => {
//   return evalTS('getCanvasMainImage', fileName);
// };
