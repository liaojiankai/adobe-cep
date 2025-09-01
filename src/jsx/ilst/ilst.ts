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
  exportOptions.artBoardClipping = true;

  const file = new File(fileName);

  doc.exportFile(file, ExportType.PNG24, exportOptions);

  for (let i = 0; i < layers.length; i++) {
    layers[i].visible = originalVisibility[i];
  }

  return file.fsName;
};
