#!/bin/bash
# 错误时立即退出
set -e

# --- 变量定义 ---

# 脚本相关的路径
# 获取脚本所在的绝对目录
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# 从脚本目录向上回溯两级, 然后获取绝对路径, 这是最稳健的定位项目根目录的方法
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

# 从项目根目录的 package.json 中读取插件 ID 和版本
PLUGIN_ID=$(jq -r .name "$PROJECT_ROOT/package.json")
VERSION=$(jq -r .version "$PROJECT_ROOT/package.json")
DATE=$(date +%Y%m%d)

SRC_DIR="$PROJECT_ROOT/dist/cep"
OUTPUT_DIR="$PROJECT_ROOT/releases"
STAGING_DIR="$PROJECT_ROOT/tmp_staging_pkg"

# 平台参数，默认为 all
PLATFORM=${1:-all}
# 新增: 第二个参数，用于判断是否要分离打包(split)，默认为 false
SPLIT=${2:-false}

# --- 函数定义 ---

# 用于打包 Windows 版本
package_win() {
  echo "📦 开始打包 Windows 版本..."

  # 准备暂存目录
  rm -rf "$STAGING_DIR"
  # 确保包含子目录的完整路径都已创建
  mkdir -p "$STAGING_DIR/$PLUGIN_ID"
  # 将插件内容复制到暂存区的一个子目录中
  cp -r "$SRC_DIR"/* "$STAGING_DIR/$PLUGIN_ID/"
  cp "$SCRIPT_DIR/install.bat" "$STAGING_DIR/"

  # 创建压缩包, 使用 -UN=UTF8 参数确保文件名编码正确
  OUTPUT_FILE="$OUTPUT_DIR/${PLUGIN_ID}-v${VERSION}-${DATE}-win.zip"
  (cd "$STAGING_DIR" && zip -r -UN=UTF8 "$OUTPUT_FILE" ./*)

  echo "✅ Windows 版本打包成功: $OUTPUT_FILE"
}

# 用于打包 macOS 版本
package_mac() {
  echo "📦 开始打包 macOS 版本..."

  # 准备暂存目录
  rm -rf "$STAGING_DIR"
  # 确保包含子目录的完整路径都已创建
  mkdir -p "$STAGING_DIR/$PLUGIN_ID"
  # 将插件内容复制到暂存区的一个子目录中
  cp -r "$SRC_DIR"/* "$STAGING_DIR/$PLUGIN_ID/"
  # 复制 .command 脚本
  cp "$SCRIPT_DIR/install.command" "$STAGING_DIR/"

  # 关键: 在打包前为脚本添加执行权限
  echo "🔧 为 install.command 添加执行权限..."
  chmod +x "$STAGING_DIR/install.command"

  # 创建压缩包, zip 命令在 Unix-like 系统上默认会保留文件权限
  OUTPUT_FILE="$OUTPUT_DIR/${PLUGIN_ID}-v${VERSION}-${DATE}-mac.zip"
  (cd "$STAGING_DIR" && zip -r -UN=UTF8 "$OUTPUT_FILE" ./*)

  echo "✅ macOS 版本打包成功: $OUTPUT_FILE"
}

# 新增: 用于打包合并版本
package_combined() {
  echo "📦 开始打包合并版本..."

  # 准备暂存目录
  rm -rf "$STAGING_DIR"
  # 确保包含子目录的完整路径都已创建
  mkdir -p "$STAGING_DIR/$PLUGIN_ID"
  # 将插件内容复制到暂存区的一个子目录中
  cp -r "$SRC_DIR"/* "$STAGING_DIR/$PLUGIN_ID/"
  # 复制 Windows 和 macOS 的安装脚本
  cp "$SCRIPT_DIR/install.bat" "$STAGING_DIR/"
  cp "$SCRIPT_DIR/install.command" "$STAGING_DIR/"

  # 关键: 为 macOS 脚本添加执行权限
  echo "🔧 为 install.command 添加执行权限..."
  chmod +x "$STAGING_DIR/install.command"

  # 创建压缩包, 使用 -UN=UTF8 参数确保文件名编码正确
  OUTPUT_FILE="$OUTPUT_DIR/${PLUGIN_ID}-v${VERSION}-${DATE}-all-platforms.zip"
  (cd "$STAGING_DIR" && zip -r -UN=UTF8 "$OUTPUT_FILE" ./*)

  echo "✅ 合并版本打包成功: $OUTPUT_FILE"
}

# --- 主逻辑 ---

echo "🚀 开始执行插件打包脚本..."
echo "项目根目录: $PROJECT_ROOT"
echo "插件ID: $PLUGIN_ID"
echo "版本号: $VERSION"
echo "目标平台: $PLATFORM"
echo "是否分离打包: $SPLIT"

# 1. 切换到项目根目录执行构建
echo "🔧 正在切换到 $PROJECT_ROOT 并执行 pnpm run build..."
cd "$PROJECT_ROOT"
if ! pnpm run build; then
  echo "❌ 构建失败，打包中止。"
  exit 1
fi
echo "👍 构建成功。"

# 2. 准备输出目录
mkdir -p "$OUTPUT_DIR"

# 3. 根据平台参数执行打包
if [ "$PLATFORM" = "win" ]; then
  package_win
elif [ "$PLATFORM" = "mac" ]; then
  package_mac
elif [ "$PLATFORM" = "all" ]; then
  if [ "$SPLIT" = "true" ]; then
    echo "🚚 检测到分离打包参数, 将为 Windows 和 macOS 分别打包..."
    package_win
    package_mac
  else
    echo "🚚 未指定分离打包, 将为 Windows 和 macOS 打包到一个文件中..."
    package_combined
  fi
else
  echo "❌ 无效的平台参数: '$PLATFORM'. 可选值为 'win', 'mac', 'all'."
  exit 1
fi

# 4. 清理工作
rm -rf "$STAGING_DIR"

echo "🎉 所有打包任务完成！"
