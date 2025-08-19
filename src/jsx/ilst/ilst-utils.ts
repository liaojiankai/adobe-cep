export interface LayerInfo {
  name: string;
  type: 'layer' | 'group';
  visible: boolean;
  opacity: number;
  blendMode: string;
  children?: LayerInfo[];
}

/**
 * 获取 Illustrator 文档的图层树状信息
 * @returns 图层树状结构数组
 */
export const getLayersTree = (): LayerInfo[] => {
  if (!app.activeDocument) {
    throw new Error('没有活动文档');
  }

  const doc = app.activeDocument;
  const layers = doc.layers;
  const result: LayerInfo[] = [];

  // 递归处理图层
  const processLayer = (layer: any): LayerInfo => {
    const layerInfo: LayerInfo = {
      name: layer.name,
      type: 'layer', // Illustrator 中主要是 layer
      visible: layer.visible,
      opacity: layer.opacity,
      blendMode: layer.blendingMode ? layer.blendingMode.toString() : 'normal'
    };

    return layerInfo;
  };

  // 处理所有图层
  for (let i = 0; i < layers.length; i++) {
    result.push(processLayer(layers[i]));
  }

  return result;
};

/**
 * 获取扁平化的图层列表（不包含层级结构）
 * @returns 扁平化的图层信息数组
 */
export const getFlatLayersList = (): LayerInfo[] => {
  if (!app.activeDocument) {
    throw new Error('没有活动文档');
  }

  const doc = app.activeDocument;
  const result: LayerInfo[] = [];

  // 收集所有图层
  for (let i = 0; i < doc.layers.length; i++) {
    const layer = doc.layers[i];
    result.push({
      name: layer.name,
      type: 'layer',
      visible: layer.visible,
      opacity: layer.opacity,
      blendMode: layer.blendingMode ? layer.blendingMode.toString() : 'normal'
    });
  }

  return result;
};

/**
 * 根据名称查找图层
 * @param name 图层名称
 * @returns 图层信息，如果未找到则返回null
 */
export const findLayerByName = (name: string): LayerInfo | null => {
  if (!app.activeDocument) {
    throw new Error('没有活动文档');
  }

  const doc = app.activeDocument;

  // 查找图层
  for (let i = 0; i < doc.layers.length; i++) {
    const layer = doc.layers[i];
    if (layer.name === name) {
      return {
        name: layer.name,
        type: 'layer',
        visible: layer.visible,
        opacity: layer.opacity,
        blendMode: layer.blendingMode ? layer.blendingMode.toString() : 'normal'
      };
    }
  }

  return null;
};

/**
 * 获取文档信息
 * @returns 文档基本信息
 */
export const getDocumentInfo = () => {
  if (!app.activeDocument) {
    throw new Error('没有活动文档');
  }

  const doc = app.activeDocument;
  return {
    name: doc.name,
    path: doc.path ? doc.path.fsName : '',
    width: doc.width,
    height: doc.height,
    layerCount: doc.layers.length
  };
};