#!/usr/bin/env node

import archiver from 'archiver';
import dayjs from 'dayjs';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径 (ES modules 替代 __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 获取项目根目录
const projectRoot = path.resolve(__dirname, '..');

// 读取 package.json
const packageJsonPath = path.join(projectRoot, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const PLUGIN_ID = packageJson.name;
const VERSION = packageJson.version;

const SRC_DIR = path.join(projectRoot, 'dist/cep');
const RELEASES_DIR = path.join(projectRoot, 'releases');
const TEMP_DIR = path.join(projectRoot, 'temp_release');

console.log('🚀 开始构建发布包...');
console.log(`插件ID: ${PLUGIN_ID}`);
console.log(`版本: ${VERSION}`);

async function createInstallScripts() {
  console.log(' 读取安装脚本模板...');

  try {
    // 读取模板文件 (使用用户修复版本)
    const templatesDir = path.join(__dirname, 'templates');
    const windowsTemplatePath = path.join(templatesDir, 'install.bat');
    const macTemplatePath = path.join(templatesDir, 'install.command');

    // 检查模板文件是否存在
    if (!fs.existsSync(windowsTemplatePath)) {
      throw new Error(`Windows 安装脚本模板不存在: ${windowsTemplatePath}`);
    }
    if (!fs.existsSync(macTemplatePath)) {
      throw new Error(`macOS 安装脚本模板不存在: ${macTemplatePath}`);
    }

    // 读取模板内容
    let windowsTemplate = await fs.readFile(windowsTemplatePath, 'utf8');
    let macTemplate = await fs.readFile(macTemplatePath, 'utf8');

    // 替换模板变量
    const replacements = {
      '{{PLUGIN_ID}}': PLUGIN_ID,
      '{{PLUGIN_NAME}}': PLUGIN_ID, // 可以单独定义一个更友好的显示名称
      '{{VERSION}}': VERSION,
    };

    // 应用替换
    for (const [placeholder, value] of Object.entries(replacements)) {
      windowsTemplate = windowsTemplate.replace(
        new RegExp(placeholder, 'g'),
        value
      );
      macTemplate = macTemplate.replace(new RegExp(placeholder, 'g'), value);
    }

    console.log(' 脚本模板处理完成');
    return {
      windowsScript: windowsTemplate,
      macScript: macTemplate,
    };
  } catch (error) {
    console.error(' 读取脚本模板失败:', error);
    throw error;
  }
}

async function createReleasePackage() {
  try {
    // 清理并创建临时目录
    await fs.remove(TEMP_DIR);
    await fs.ensureDir(TEMP_DIR);
    await fs.ensureDir(RELEASES_DIR);

    // 检查源目录是否存在
    if (!fs.existsSync(SRC_DIR)) {
      throw new Error(`源目录不存在: ${SRC_DIR}`);
    }

    // 复制 CEP 文件到临时目录
    console.log('📁 复制 CEP 文件...');
    const cepDestDir = path.join(TEMP_DIR, PLUGIN_ID);
    await fs.copy(SRC_DIR, cepDestDir);

    // 创建安装脚本
    const { windowsScript, macScript } = await createInstallScripts();

    // Windows 安装脚本
    const windowsScriptPath = path.join(TEMP_DIR, 'install.bat');
    await fs.writeFile(windowsScriptPath, windowsScript, { encoding: 'utf8' });

    // macOS 安装脚本 - 这里设置正确的权限
    const macScriptPath = path.join(TEMP_DIR, 'install.command');
    await fs.writeFile(macScriptPath, macScript, { encoding: 'utf8' });

    // 对 macOS 脚本设置执行权限 (0755)
    await fs.chmod(macScriptPath, 0o755);

    // 创建说明文件
    const readmePath = path.join(TEMP_DIR, 'README.txt');
    const readmeContent = `${PLUGIN_ID} v${VERSION} 安装包

安装说明:

Windows 用户:
双击运行 install.bat 文件即可自动安装插件

macOS 用户:
方式1：双击运行 install.command 文件（推荐）
方式2：如果无法双击执行，请打开终端并运行以下命令：
       chmod +x install.command
       ./install.command

注意：由于跨平台打包的限制，Mac用户可能需要手动添加执行权限。
脚本已内置自动权限修复功能，会在首次运行时自动处理。

插件将安装到:
- Windows: %APPDATA%\\Adobe\\CEP\\extensions\\${PLUGIN_ID}
- macOS: ~/Library/Application Support/Adobe/CEP/extensions/${PLUGIN_ID}

安装完成后请重启 Adobe 软件以加载插件。

发布日期: ${dayjs().format('YYYY-MM-DD HH:mm:ss')}
版本: ${VERSION}
`;
    await fs.writeFile(readmePath, readmeContent, { encoding: 'utf8' });

    // 创建压缩包
    console.log(' 创建压缩包...');
    const zipFileName = `${PLUGIN_ID}_${VERSION}.zip`;
    const zipFilePath = path.join(RELEASES_DIR, zipFileName);

    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve, reject) => {
      output.on('close', () => {
        console.log(` 发布包创建成功: ${zipFileName}`);
        console.log(
          ` 文件大小: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`
        );

        // 清理临时目录
        fs.remove(TEMP_DIR).then(() => {
          console.log('🧹 临时文件已清理');
          resolve(zipFilePath);
        });
      });

      archive.on('error', err => {
        reject(err);
      });

      archive.pipe(output);

      // 添加临时目录中的所有文件到压缩包
      archive.directory(TEMP_DIR, false);

      archive.finalize();
    });
  } catch (error) {
    console.error('❌ 创建发布包失败:', error);
    throw error;
  }
}

// 主函数
async function main() {
  try {
    const zipPath = await createReleasePackage();
    console.log('');
    console.log(' 发布包构建完成！');
    console.log(` 文件位置: ${zipPath}`);
    console.log('');
    console.log('压缩包内容:');
    console.log(`   ${PLUGIN_ID}/          - CEP 扩展文件`);
    console.log('   install.bat          - Windows 安装脚本');
    console.log('   install.command      - macOS 安装脚本 (可双击执行)');
    console.log('   README.txt           - 安装说明');
  } catch (error) {
    console.error(' 构建失败:', error);
    process.exit(1);
  }
}

// 检查是否为主模块运行
if (
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('build-release.js')
) {
  main().catch(console.error);
}

export { createReleasePackage };
