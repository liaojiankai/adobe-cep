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
export const getLayerToPNG = (layerIndex: number, fileName: string) => {
  try {
    if (!app.activeDocument) {
      $.writeln('No active document found');
      throw new Error('没有活动的文档，请先打开一个Illustrator文档');
    }

    const doc = app.activeDocument;
    const layers = doc.layers;

    if (!layers || layers.length === 0) {
      $.writeln('No layers found in document');
      throw new Error('文档中没有找到图层');
    }

    if (layerIndex < 0 || layerIndex >= layers.length) {
      $.writeln(`Invalid layer index: ${layerIndex}, total layers: ${layers.length}`);
      throw new Error(`无效的图层索引: ${layerIndex}，文档共有 ${layers.length} 个图层`);
    }

    const targetLayer = layers[layerIndex];

    if (!targetLayer.visible) {
      $.writeln(`Target layer is not visible: ${targetLayer.name}`);
      throw new Error(`目标图层 "${targetLayer.name}" 不可见，请在Illustrator中显示该图层`);
    }

    $.writeln(`Exporting layer: ${targetLayer.name} (index: ${layerIndex})`);

    // 确保目标图层可见，其他图层不可见
    const originalVisibility: boolean[] = [];
    for (let i = 0; i < layers.length; i++) {
      originalVisibility[i] = layers[i].visible;
      if (i !== layerIndex) {
        layers[i].visible = false;
      }
    }

    try {
      const exportOptions: any = new ExportOptionsPNG24();
      exportOptions.transparency = true;
      exportOptions.antiAliasing = true;
      exportOptions.artBoardClipping = true;

      // 使用完整的文件路径
      const exportPath = Folder.desktop + '/' + fileName;
      const file = new File(exportPath);

      $.writeln(`Exporting to: ${exportPath}`);

      // 导出文件，不检查返回值
      doc.exportFile(file, ExportType.PNG24, exportOptions);

      // 恢复图层可见性
      for (let i = 0; i < layers.length; i++) {
        layers[i].visible = originalVisibility[i];
      }

      $.writeln(`Export successful: ${file.fsName}`);
      return file.fsName;

    } catch (exportError) {
      // 恢复图层可见性
      for (let i = 0; i < layers.length; i++) {
        layers[i].visible = originalVisibility[i];
      }
      throw exportError;
    }

  } catch (error: any) {
    $.writeln('Export layer to PNG failed: ' + (error.message || 'Unknown error'));
    throw error;
  }
};

/**
 * 导出画布主图（所有可见图层的组合图片）
 */
export const getCanvasMainImage = (fileName: string) => {
  try {
    if (!app.activeDocument) {
      $.writeln('No active document found');
      throw new Error('没有活动的文档，请先打开一个Illustrator文档');
    }

    const doc = app.activeDocument;
    const layers = doc.layers;

    if (!layers || layers.length === 0) {
      $.writeln('No layers found in document');
      throw new Error('文档中没有找到图层');
    }

    $.writeln('Exporting canvas main image (visible layers only)');

    // 记录所有图层的原始可见性
    const originalVisibility: boolean[] = [];
    for (let i = 0; i < layers.length; i++) {
      originalVisibility[i] = layers[i].visible;
    }

    try {
      // 保持图层的原始可见性状态，不强制设置所有图层为可见
      // 这样只会导出当前眼睛激活的可见图层
      
      const exportOptions: any = new ExportOptionsPNG24();
      exportOptions.transparency = true;
      exportOptions.antiAliasing = true;
      exportOptions.artBoardClipping = true;

      // 使用完整的文件路径
      const exportPath = Folder.desktop + '/' + fileName;
      const file = new File(exportPath);

      $.writeln(`Exporting visible layers to: ${exportPath}`);

      // 导出文件，保持当前图层的可见性状态
      doc.exportFile(file, ExportType.PNG24, exportOptions);

      $.writeln(`Canvas export successful: ${file.fsName}`);
      return file.fsName;

    } catch (exportError) {
      throw exportError;
    }

  } catch (error: any) {
    $.writeln('Export canvas main image failed: ' + (error.message || 'Unknown error'));
    throw error;
  }
};
