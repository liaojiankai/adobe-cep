# Adobe CEP 安装脚本问题修复说明

## 🚨 问题描述

在运行 `install.bat` 时可能遇到以下错误：

```
'EST_DIR' 不是内部或外部命令，也不是可运行的程序
'1' 不是内部或外部命令，也不是可运行的程序
'xist' 不是内部或外部命令，也不是可运行的程序
鏈彂鐜扮増鏈啿绐?)
```

## 🔍 根本原因

1. **编码问题**: Windows批处理文件的UTF-8编码支持不一致
2. **变量解析错误**: `enabledelayedexpansion` 与变量引用语法冲突
3. **命令分割**: 长命令行被错误解析
4. **系统兼容性**: 不同Windows版本对批处理语法支持不同

## 🛠️ 解决方案

### 方案1: 使用修复版脚本

使用 `install-fixed.bat`，主要改进：

```batch
# 编码修复
chcp 936 >nul 2>&1
if errorlevel 1 chcp 65001 >nul 2>&1

# 变量引用简化
set PLUGIN_ID={{PLUGIN_ID}}
set SRC_DIR=%SCRIPT_DIR%\%PLUGIN_ID%

# 错误处理改进
set COPY_RESULT=%errorlevel%
if %COPY_RESULT% equ 0 (
    echo [成功] 插件安装成功！
)
```

### 方案2: 使用简化版脚本

使用 `install-simple.bat`，特点：

- 🔧 **去除复杂特性**: 不使用 `enabledelayedexpansion`
- 📝 **英文错误信息**: 避免编码问题
- 🎯 **逐步执行**: 明确的错误检查点
- 🔄 **兼容性优先**: 支持更多Windows版本

## 🚀 使用建议

### 立即解决方案：

1. **编码转换**：

   ```cmd
   # 将脚本转换为ANSI编码
   notepad install.bat
   # 另存为 → 编码选择ANSI
   ```

2. **手动安装**：

   ```cmd
   # 1. 启用调试模式
   reg add "HKEY_CURRENT_USER\Software\Adobe\CSXS.10" /v PlayerDebugMode /t REG_DWORD /d 1 /f

   # 2. 复制文件
   xcopy "com.anta.cep" "%APPDATA%\Adobe\CEP\extensions\com.anta.cep\" /E /I /Y
   ```

### 长期解决方案：

1. 使用修复后的脚本模板
2. 测试多个Windows版本兼容性
3. 添加更详细的错误处理

## 📋 测试清单

- [ ] Windows 10 (1909+)
- [ ] Windows 11
- [ ] 中文系统环境
- [ ] 英文系统环境
- [ ] 不同权限级别
- [ ] Adobe软件运行时安装

## 🔧 调试命令

如果仍有问题，请运行：

```cmd
# 查看当前编码
chcp

# 查看变量值
echo PLUGIN_ID=%PLUGIN_ID%
echo SCRIPT_DIR=%SCRIPT_DIR%
echo USER_DEST_DIR=%USER_DEST_DIR%

# 手动测试注册表
reg query "HKEY_CURRENT_USER\Software\Adobe\CSXS.10" /v PlayerDebugMode
```

## 📞 支持

如果问题仍未解决：

1. 使用 `install-simple.bat`
2. 提供完整的错误日志
3. 说明Windows版本和语言设置
