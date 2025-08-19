import { LayerInfo } from '../../shared/universals'

export const getDocumentDir = () => app.activeDocument?.path.fsName;

export const getDocumentPath = () => app.activeDocument?.fullName.fsName;

export const getDocumentName = () => app.activeDocument?.name;



/**
 * 获取图层树状信息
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
      type: layer.typename === 'LayerSet' ? 'group' : 'layer',
      visible: layer.visible,
      opacity: layer.opacity,
      blendMode: layer.blendMode.toString()
    };

    // 如果是图层组，递归获取子图层
    if (layer.typename === 'LayerSet') {
      layerInfo.children = [];
      const layerSet = layer as LayerSet;

      // 遍历图层组中的所有图层
      for (let i = 0; i < layerSet.layers.length; i++) {
        const childLayer = layerSet.layers[i];
        layerInfo.children.push(processLayer(childLayer));
      }
    }

    return layerInfo;
  };

  // 处理所有顶级图层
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

  // 递归收集所有图层
  const collectLayers = (layers: any) => {
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];

      result.push({
        name: layer.name,
        type: layer.typename === 'LayerSet' ? 'group' : 'layer',
        visible: layer.visible,
        opacity: layer.opacity,
        blendMode: layer.blendMode.toString()
      });

      // 如果是图层组，递归处理子图层
      if (layer.typename === 'LayerSet') {
        collectLayers(layer.layers);
      }
    }
  };

  collectLayers(doc.layers);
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

  // 递归查找图层
  const searchLayer = (layers: any): LayerInfo | null => {
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];

      if (layer.name === name) {
        return {
          name: layer.name,
          type: layer.typename === 'LayerSet' ? 'group' : 'layer',
          visible: layer.visible,
          opacity: layer.opacity,
          blendMode: layer.blendMode.toString()
        };
      }

      // 如果是图层组，递归搜索子图层
      if (layer.typename === 'LayerSet') {
        const found = searchLayer(layer.layers);
        if (found) return found;
      }
    }
    return null;
  };

  return searchLayer(doc.layers);
};
