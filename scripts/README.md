# CEP 插件发布构建说明

## 功能概述

本解决方案实现了 CEP 插件的自动化发布打包，在运行构建后自动生成包含安装脚本的发布包。

## 文件结构

```
scripts/
├── build-release.js          # 主要的发布构建脚本
├── templates/                # 安装脚本模板目录
│   ├── install.bat          # Windows 安装脚本模板
│   └── install.command      # macOS 安装脚本模板 (可双击运行)
└── README.md                # 本说明文件

releases/                     # 自动生成的发布包目录
└── com.anta.cep_0.0.1-20250916.zip  # 发布包
```

## 使用方法

### 方法一：直接运行发布脚本

```bash
node scripts/build-release.js
```

### 方法二：使用 npm 脚本（推荐）

```bash
# 仅构建发布包
npm run build:release

# 完整构建 + 发布包（如果构建环境正常）
npm run build
```

## 生成的发布包内容

每个发布包包含以下文件：

- `com.anta.cep/` - CEP 扩展的所有文件
- `install.bat` - Windows 一键安装脚本
- `install.command` - macOS 一键安装脚本（可双击运行）
- `README.txt` - 用户安装说明

## 安装脚本功能

### Windows (install.bat)

- 自动启用 Adobe CEP 调试模式
- 检查系统目录中的版本冲突
- 将插件安装到用户目录：`%APPDATA%\Adobe\CEP\extensions\com.anta.cep`
- 可双击直接运行

### macOS (install.command)

- 自动启用 Adobe CEP 调试模式
- 检查系统目录中的版本冲突
- 将插件安装到用户目录：`~/Library/Application Support/Adobe/CEP/extensions/com.anta.cep`
- 可双击直接运行（具有执行权限）
- 包含错误处理，避免权限问题

## 配置说明

### 自定义插件信息

修改 `scripts/templates/` 中的模板文件，可以自定义：

- 插件显示名称（通过 `{{PLUGIN_NAME}}` 占位符）
- 其他安装提示信息

### 支持的占位符

- `{{PLUGIN_ID}}` - 从 package.json 读取的插件 ID
- `{{PLUGIN_NAME}}` - 插件显示名称
- `{{VERSION}}` - 版本号
- `{{DATE}}` - 构建日期

## 自动化流程

1. 复制 `dist/cep` 下的所有文件
2. 根据模板生成平台特定的安装脚本
3. 创建说明文档
4. 打包成 ZIP 文件：`{插件ID}_{版本}-{日期}.zip`
5. 保存到 `releases/` 目录
6. 为 macOS 脚本设置正确的执行权限

## 依赖项

- `archiver` - 用于创建 ZIP 包
- `fs-extra` - 文件系统操作
- `dayjs` - 日期格式化

## 注意事项

1. **macOS 权限**: `.command` 文件在创建时自动设置 755 权限，确保可以双击运行
2. **编码**: 所有脚本使用 UTF-8 编码，支持中文显示
3. **路径安全**: 安装到用户目录，无需管理员权限
4. **版本冲突**: 自动检测并警告可能的版本冲突

## 错误排查

如果遇到问题，请检查：

1. `dist/cep` 目录是否存在且包含必要文件
2. `scripts/templates/` 目录下的模板文件是否完整
3. Node.js 版本是否支持 ES modules (Node 14+)
4. 是否安装了必要的依赖包

