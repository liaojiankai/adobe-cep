type ComponentMap = Record<string, unknown>;
type VueApp = { component: (name: string, component: unknown) => void };

// 创建组件安装器类
export class ComponentInstaller<T extends ComponentMap> {
  private _isInstalled = false;
  private _currentNamespace = '';
  private _componentMap: T;
  private _componentNames: (keyof T)[];

  constructor(componentMap: T) {
    this._componentMap = componentMap;
    this._componentNames = Object.keys(componentMap) as (keyof T)[];
  }

  // 安装组件
  install = (app: VueApp, namespace: string = 'At') => {
    this._componentNames.forEach(name => {
      const componentName = `${namespace}${String(name)}`;
      app.component(componentName, this._componentMap[name]);
    });

    // 记录安装状态和namespace
    this._isInstalled = true;
    this._currentNamespace = namespace;
  };

  // 获取组件名映射
  getComponentNames = () => {
    if (!this._isInstalled) {
      throw new Error(
        'Components not installed yet. Please call install() first.'
      );
    }

    const names = {} as Record<keyof T, string>;
    this._componentNames.forEach(name => {
      names[name] = `${this._currentNamespace}${String(name)}`;
    });

    return names;
  };

  // 创建动态组件名代理
  createComponentNamesProxy = () => {
    return new Proxy({} as Record<keyof T, string>, {
      get: (_, prop) => {
        if (!this._isInstalled) {
          throw new Error(
            'Components not installed yet. Please call install() first.'
          );
        }

        const names = this.getComponentNames();
        return names[prop as keyof T];
      },

      ownKeys: () => {
        if (!this._isInstalled) {
          throw new Error(
            'Components not installed yet. Please call install() first.'
          );
        }
        return Object.keys(this.getComponentNames());
      },

      has: (_, prop) => {
        if (!this._isInstalled) {
          throw new Error(
            'Components not installed yet. Please call install() first.'
          );
        }
        return prop in this.getComponentNames();
      },
    });
  };

  // 检查是否已安装
  get isInstalled() {
    return this._isInstalled;
  }

  // 获取当前命名空间
  get currentNamespace() {
    return this._currentNamespace;
  }
}

// 创建组件安装器的工厂函数
export const createComponentInstaller = <T extends ComponentMap>(
  componentMap: T
) => {
  return new ComponentInstaller(componentMap);
};
