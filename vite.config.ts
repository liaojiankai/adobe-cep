import process from 'node:process';

import vue from '@vitejs/plugin-vue';
import autoprefixer from 'autoprefixer';
import { codeInspectorPlugin } from 'code-inspector-plugin';
import path from 'path';
import tailwindcss from 'tailwindcss';
import AutoImport from 'unplugin-auto-import/vite';
import { defineConfig, loadEnv } from 'vite';
import { cep, runAction } from 'vite-cep-plugin';

import cepConfig from './cep.config';
import { extendscriptConfig } from './vite.es.config';

const extensions = ['.js', '.ts', '.tsx'];

const devDist = 'dist';
const cepDist = 'cep';

const src = path.resolve(__dirname, 'src');
const root = path.resolve(src, 'js');
const outDir = path.resolve(__dirname, 'dist', cepDist);

const debugReact = process.env.DEBUG_REACT === 'true';
const isProduction = process.env.NODE_ENV === 'production';
const isMetaPackage = process.env.ZIP_PACKAGE === 'true';
const isPackage = process.env.ZXP_PACKAGE === 'true' || isMetaPackage;
const isServe = process.env.SERVE_PANEL === 'true';
const action = process.env.BOLT_ACTION;

const input = {};
cepConfig.panels.map(panel => {
  input[panel.name] = path.resolve(root, panel.mainPath);
});

const config = {
  cepConfig,
  isProduction,
  isPackage,
  isMetaPackage,
  isServe,
  debugReact,
  dir: `${__dirname}/${devDist}`,
  cepDist: cepDist,
  zxpDir: `${__dirname}/${devDist}/zxp`,
  zipDir: `${__dirname}/${devDist}/zip`,
  packages: cepConfig.installModules || [],
};

if (action) runAction(config, action);

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'AT_');
  const target = env.AT_BASE_API;

  console.log('AT_BASE_API: ', target);

  console.log('JSON.stringify(env): ', JSON.stringify(env));

  return {
    define: {
      'window.__APP__': JSON.stringify(env),
    },
    plugins: [
      vue(),
      cep(config),
      codeInspectorPlugin({
        bundler: 'vite',
      }),
      AutoImport({
        include: [/.[tj]sx?$/, /\.vue$/, /\.vue\?vue/, /\.md$/],
        imports: [
          // 插件预设支持导入的api
          'vue',
          'vue-router',
          'pinia',
          // 自定义导入的api
        ],
        eslintrc: {
          enabled: true,
          filepath: './.eslintrc-auto-import.json',
          globalsPropValue: true,
        },
        dts: './auto-imports.d.ts',
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src/js'),
        '@pages': path.resolve(__dirname, 'src/js/pages'),
        '@components': path.resolve(__dirname, 'src/js/components'),
        '@stores': path.resolve(__dirname, 'src/js/stores'),
        '@router': path.resolve(__dirname, 'src/js/router'),
        '@lib': path.resolve(__dirname, 'src/lib'),
        '@utils': path.resolve(__dirname, 'src/lib/utils'),
        '@cep': path.resolve(__dirname, 'src/lib/cep'),
        '@assets': path.resolve(__dirname, 'src/js/assets'),
        '@shared': path.resolve(__dirname, 'src/shared'),
        '@jsx': path.resolve(__dirname, 'src/jsx'),
        '@esTypes': path.resolve(__dirname, 'src'),
      },
    },
    root,
    clearScreen: false,
    server: {
      host: '0.0.0.0',
      port: cepConfig.port,
      proxy: {
        '^/local': {
          target: target || '/',
          secure: false,
          changeOrigin: true,
          rewrite: path => path.replace(/^\/local/, '/'),
        },
      },
    },
    preview: {
      port: cepConfig.servePort,
    },
    css: {
      postcss: {
        plugins: [tailwindcss, autoprefixer],
      },
    },

    build: {
      sourcemap: isPackage
        ? cepConfig.zxp.sourceMap
        : cepConfig.build?.sourceMap,
      watch: {
        include: 'src/jsx/**',
      },
      // commonjsOptions: {
      //   transformMixedEsModules: true,
      // },
      rollupOptions: {
        input,
        output: {
          manualChunks: {},
          // esModule: false,
          preserveModules: false,
          format: 'cjs',
        },
      },
      target: 'chrome74',
      outDir,
    },
  };
});

// rollup es3 build
const outPathExtendscript = path.join('dist', cepDist, 'jsx', 'index.js');
extendscriptConfig(
  `src/jsx/index.ts`,
  outPathExtendscript,
  cepConfig,
  extensions,
  isProduction,
  isPackage
);
