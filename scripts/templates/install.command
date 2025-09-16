#!/bin/bash

# 首先确保脚本本身有执行权限（防止Windows打包时权限丢失）
CURRENT_SCRIPT="${BASH_SOURCE[0]}"
if [ ! -x "$CURRENT_SCRIPT" ]; then
    echo "⚠️  检测到脚本没有执行权限，正在修复..."
    chmod +x "$CURRENT_SCRIPT"
    echo "✅ 权限修复完成，重新启动脚本..."
    exec "$CURRENT_SCRIPT" "$@"
fi

# --- 变量定义 ---
PLUGIN_ID="com.anta.cep"
# 获取脚本所在的目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
SRC_DIR="$SCRIPT_DIR/$PLUGIN_ID"

# 插件安装路径 (用户目录，无需 sudo)
USER_DEST_DIR="$HOME/Library/Application Support/Adobe/CEP/extensions"
# 系统插件目录 (用于冲突检查)
SYSTEM_DEST_DIR="/Library/Application Support/Adobe/CEP/extensions"

# --- 主逻辑 ---
echo ""
echo "=============================================="
echo "    AI 插件一键安装脚本 (macOS)              "
echo "=============================================="
echo ""
echo "本脚本将执行以下操作:"
echo "1. 检查系统目录中是否有冲突的旧版本插件."
echo "2. 将插件安装到当前用户目录下."
echo ""


# 2. 检查冲突
echo "[1/2] 正在检查是否存在冲突..."
if [ -d "$SYSTEM_DEST_DIR/$PLUGIN_ID" ]; then
    echo "[警告] 在系统公共目录中发现同名插件:"
    echo "      $SYSTEM_DEST_DIR/$PLUGIN_ID"
    echo "      这可能导致版本冲突. 建议您手动删除该目录后再试."
    echo ""
else
    echo "      未在系统目录中发现冲突."
fi
echo ""

# 3. 安装插件
echo "[2/2] 正在安装插件到用户目录..."
echo "      源目录: $SRC_DIR"
echo "      目标目录: $USER_DEST_DIR/$PLUGIN_ID"
echo ""

# 确保目标目录存在
mkdir -p "$USER_DEST_DIR"

# 执行纯净复制 (先删除旧的，再复制新的)
if [ -d "$USER_DEST_DIR/$PLUGIN_ID" ]; then
  echo "      发现旧版本，正在清理..."
  rm -rf "$USER_DEST_DIR/$PLUGIN_ID"
fi

cp -R "$SRC_DIR" "$USER_DEST_DIR/"

if [ $? -eq 0 ]; then
  echo "[成功] 插件已成功安装!"
else
  echo "[错误] 文件复制失败!"
  echo "      请检查是否有足够的权限。"
  exit 1
fi

echo ""
echo "=============================================="
echo ""
echo "🎉 安装完成! 请重启您的 Adobe Illustrator."
echo ""
