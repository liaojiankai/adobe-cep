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
  cp "$SCRIPT_DIR/install.sh" "$STAGING_DIR/"

  # 创建压缩包, 使用 -UN=UTF8 参数确保文件名编码正确
  OUTPUT_FILE="$OUTPUT_DIR/${PLUGIN_ID}-v${VERSION}-${DATE}-mac.zip"
  (cd "$STAGING_DIR" && zip -r -UN=UTF8 "$OUTPUT_FILE" ./*)

  echo "✅ macOS 版本打包成功: $OUTPUT_FILE"
}

# --- 主逻辑 ---

echo "🚀 开始执行插件打包脚本..."
echo "项目根目录: $PROJECT_ROOT"
echo "插件ID: $PLUGIN_ID"
echo "版本号: $VERSION"
echo "目标平台: $PLATFORM"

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
if [ "$PLATFORM" = "all" ] || [ "$PLATFORM" = "win" ]; then
  package_win
fi

if [ "$PLATFORM" = "all" ] || [ "$PLATFORM" = "mac" ]; then
  package_mac
fi

# 4. 清理工作
rm -rf "$STAGING_DIR"

echo "🎉 所有打包任务完成！"
