/* eslint-disable @typescript-eslint/no-unused-vars */
import { ArtboardInfo, LayerInfo } from '../../shared/universals';
import {
  helloArrayStr,
  helloError,
  helloNum,
  helloObj,
  helloStr,
  helloVoid,
} from '../utils/samples';

export { helloArrayStr, helloError, helloNum, helloObj, helloStr, helloVoid };

export const helloWorld2 = () => {
  alert('Hello from Photoshop');
};

export function placeImage(filePath: string) {}

export function openFolder(folderPath: string) {}

export function getArtboards(): ArtboardInfo[] {
  if (!app.activeDocument) {
    return [];
  }
  return [];
}

export const getLayersTree = (): LayerInfo[] => {
  if (!app.activeDocument || !app.activeDocument.layers) {
    return [];
  }
  return [];
};

export const getLayerToPNG = (layerIndex: number, fileName: string) => {};
