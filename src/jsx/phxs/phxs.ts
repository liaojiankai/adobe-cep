/* eslint-disable @typescript-eslint/no-unused-vars */
import { ArtboardInfo, LayerInfo } from '../../shared/universals';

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

export const createTemplateLayerAndPlaceImage = (
  imagePath: string,
  id: string
) => {};
