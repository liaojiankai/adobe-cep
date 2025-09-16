import { ArtboardInfo, LayerInfo } from '../../shared/universals';
/**
 * 将图片放置到当前文档
 */
export function placeImage(filePath: string) {
  if (app.documents.length === 0) {
    return;
  }
  const doc = app.activeDocument;
  const imageFile = new File(filePath);
  if (!imageFile.exists) {
    return;
  }
  const placed = doc.placedItems.add();
  placed.file = imageFile;
  placed.embed();
  placed.position = [0, 0];
}

export function openFolder(folderPath: string) {
  const folder = new Folder(folderPath);
  if (!folder.exists) {
    return;
  }
  folder.execute();
}

export function getArtboards(): ArtboardInfo[] {
  if (!app.activeDocument) {
    return [];
  }
  const artboards = app.activeDocument.artboards;
  const artboardsInfo = [];
  for (let i = 0; i < artboards.length; i++) {
    const artboard = artboards[i];
    artboardsInfo.push({
      index: i,
      name: artboard.name,
      rect: artboard.artboardRect, // [left, top, right, bottom]
    });
  }
  return artboardsInfo;
}

export function getLayersTree(): LayerInfo[] {
  if (!app.activeDocument || !app.activeDocument.layers) {
    return [];
  }
  const layers = app.activeDocument.layers;
  const layersTree = [];

  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    layersTree.push({
      index: i,
      name: layer.name,
      visible: layer.visible,
      locked: layer.locked,
      typename: layer.typename,
    });
  }

  return layersTree;
}

/**
 * 根据当前画板导出指定图层为PNG24
 */
export const getPNG = (layerIndex: number, fileName: string) => {
  if (!app.activeDocument) {
    alert('No active document found.');
    return null;
  }

  const doc = app.activeDocument;
  const layers = doc.layers;

  if (layerIndex === -1) {
    const exportOptions: any = new ExportOptionsPNG24();
    exportOptions.transparency = true;
    exportOptions.antiAliasing = true;
    exportOptions.artBoardClipping = true;

    const file = new File(fileName);
    if (file.parent && !file.parent.exists) {
      file.parent.create();
    }

    doc.exportFile(file, ExportType.PNG24, exportOptions);
    return file.fsName;
  }

  if (layerIndex < 0 || layerIndex >= layers.length) {
    return null;
  }

  const targetLayer = layers[layerIndex];

  if (!targetLayer.visible) {
    return null;
  }

  // 确保目标图层可见，其他图层不可见
  const originalVisibility: boolean[] = [];
  for (let i = 0; i < layers.length; i++) {
    originalVisibility[i] = layers[i].visible;
    if (i !== layerIndex) {
      layers[i].visible = false;
    }
  }

  const exportOptions: any = new ExportOptionsPNG24();
  exportOptions.transparency = true;
  exportOptions.antiAliasing = true;
  exportOptions.artBoardClipping = false;

  const file = new File(fileName);
  if (file.parent && !file.parent.exists) {
    file.parent.create();
  }

  doc.exportFile(file, ExportType.PNG24, exportOptions);

  for (let i = 0; i < layers.length; i++) {
    layers[i].visible = originalVisibility[i];
  }

  return file.fsName;
};

/**
 * 导出当前选区为PNG图片
 */
export const exportSelectionToPNG = (fileName: string) => {
  if (!app.activeDocument) {
    alert('No active document found.');
    return null;
  }

  const doc = app.activeDocument;
  const selection = doc.selection;

  if (selection.length === 0) {
    alert('Please select objects to export.');
    return null;
  }

  const selectionBounds = getSelectionBounds(selection);
  if (!selectionBounds) {
    alert('Unable to get selection bounds.');
    return null;
  }

  doc.artboards.add(selectionBounds as any);
  const tempArtboardIndex = doc.artboards.length - 1;

  doc.artboards.setActiveArtboardIndex(tempArtboardIndex);

  const exportOptions: any = new ExportOptionsPNG24();
  exportOptions.antiAliasing = true;
  exportOptions.transparency = true;
  exportOptions.artBoardClipping = true;
  exportOptions.horizontalScale = 1.0;
  exportOptions.verticalScale = 1.0;
  exportOptions.matte = false;
  exportOptions.saveAsHTML = false;

  const file = new File(fileName);

  try {
    doc.exportFile(file, ExportType.PNG24, exportOptions);

    doc.artboards[tempArtboardIndex].remove();

    return file.fsName;
  } catch (error) {
    if (doc.artboards.length > tempArtboardIndex) {
      doc.artboards[tempArtboardIndex].remove();
    }
    alert('Export failed: ' + String(error));
    return null;
  }
};

/**
 * 获取选区的边界框
 */
function getSelectionBounds(selection: any[]): number[] | null {
  if (selection.length === 0) return null;

  let minX = Infinity;
  let minY = -Infinity;
  let maxX = -Infinity;
  let maxY = Infinity;

  for (let i = 0; i < selection.length; i++) {
    const item = selection[i];
    const bounds = item.geometricBounds;

    minX = Math.min(minX, bounds[0]);
    minY = Math.max(minY, bounds[1]);
    maxX = Math.max(maxX, bounds[2]);
    maxY = Math.min(maxY, bounds[3]);
  }

  const margin = 10;
  return [minX - margin, minY + margin, maxX + margin, maxY - margin];
}

let cacheUse = '';

const layerName = 'ANTA_TEMP';
export const createTemplateLayerAndPlaceImage = (
  imagePath: string,
  id: string
) => {
  if (app.documents.length === 0) {
    alert('No active document found.');
    return null;
  }

  const doc = app.activeDocument;
  const imageFile = new File(imagePath);

  if (!imageFile.exists) {
    alert('image file not found' + imagePath);
    return null;
  }

  let targetLayer: any = null;

  const temp = cacheUse === id;
  cacheUse = id;

  let layerExists = false;
  for (let i = 0; i < doc.layers.length; i++) {
    if (doc.layers[i].name === layerName) {
      doc.layers[i].remove();
      layerExists = true;
      break;
    }
  }

  if (temp && layerExists) {
    return false;
  }

  targetLayer = doc.layers.add();
  targetLayer.name = layerName;

  doc.activeLayer = targetLayer;

  const placedItem = targetLayer.placedItems.add();
  placedItem.file = imageFile;

  const artboard = doc.artboards[doc.artboards.getActiveArtboardIndex()];
  const artboardRect = artboard.artboardRect;
  const artboardWidth = artboardRect[2] - artboardRect[0];
  const artboardHeight = artboardRect[1] - artboardRect[3];

  placedItem.position = [artboardRect[0], artboardRect[1]];

  const imageWidth = placedItem.width;
  const imageHeight = placedItem.height;

  const maxWidth = artboardWidth * 0.8;
  const maxHeight = artboardHeight * 0.8;

  const scaleX = maxWidth / imageWidth;
  const scaleY = maxHeight / imageHeight;
  const scale = Math.min(scaleX, scaleY, 1);

  if (scale < 1) {
    placedItem.width = imageWidth * scale;
    placedItem.height = imageHeight * scale;
  }

  const centerX = artboardRect[0] + artboardWidth / 2;
  const centerY = artboardRect[1] - artboardHeight / 2;

  placedItem.position = [
    centerX - placedItem.width / 2,
    centerY + placedItem.height / 2,
  ];

  // 嵌入图片
  placedItem.embed();
  return true;
};

export const delTemplateLayer = () => {
  const doc = app.activeDocument;
  for (let i = 0; i < doc.layers.length; i++) {
    if (doc.layers[i].name === layerName) {
      doc.layers[i].remove();
      break;
    }
  }
};

let i = 1;
export const placedImage = (imagePath: string) => {
  if (app.documents.length === 0) {
    alert('No active document found.');
    return null;
  }

  const doc = app.activeDocument;
  const imageFile = new File(imagePath);

  if (!imageFile.exists) {
    alert('image file not found' + imagePath);
    return null;
  }

  let targetLayer: any = null;

  targetLayer = doc.layers.add();
  i++;
  targetLayer.name = `ANTA_${i}`;

  doc.activeLayer = targetLayer;

  const placedItem = targetLayer.placedItems.add();
  placedItem.file = imageFile;

  const artboard = doc.artboards[doc.artboards.getActiveArtboardIndex()];
  const artboardRect = artboard.artboardRect;
  const artboardWidth = artboardRect[2] - artboardRect[0];
  const artboardHeight = artboardRect[1] - artboardRect[3];

  placedItem.position = [artboardRect[0], artboardRect[1]];

  const imageWidth = placedItem.width;
  const imageHeight = placedItem.height;

  const maxWidth = artboardWidth * 0.8;
  const maxHeight = artboardHeight * 0.8;

  const scaleX = maxWidth / imageWidth;
  const scaleY = maxHeight / imageHeight;
  const scale = Math.min(scaleX, scaleY, 1);

  if (scale < 1) {
    placedItem.width = imageWidth * scale;
    placedItem.height = imageHeight * scale;
  }

  const centerX = artboardRect[0] + artboardWidth / 2;
  const centerY = artboardRect[1] - artboardHeight / 2;

  placedItem.position = [
    centerX - placedItem.width / 2,
    centerY + placedItem.height / 2,
  ];

  // 嵌入图片
  placedItem.embed();
};
