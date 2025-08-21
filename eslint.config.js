import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import vue from 'eslint-plugin-vue';
import { createRequire } from 'node:module';
import vueParser from 'vue-eslint-parser';

const require = createRequire(import.meta.url);
const autoImportGlobals = require('./.eslintrc-auto-import.json');

export default [
  // Base JavaScript configuration
  js.configs.recommended,

  // Vue 3 configuration
  ...vue.configs['flat/recommended'],

  // TypeScript configuration
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: typescriptParser,
        ecmaVersion: 2022,
        sourceType: 'module',
        extraFileExtensions: ['.vue'],
      },
      globals: {
        ...autoImportGlobals.globals,
        // DOM types that ESLint might not recognize
        RequestInit: 'readonly',
        Response: 'readonly',
        Request: 'readonly',
        fetch: 'readonly',
        AbortController: 'readonly',
        URLSearchParams: 'readonly',
        FormData: 'readonly',
        BodyInit: 'readonly',
        Buffer: 'readonly',
        ExternalObject: 'readonly',
        system: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
    },
    rules: {
      ...typescript.configs.recommended.rules,
      // TypeScript specific rules
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },

  // Vue specific rules
  {
    files: ['**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
      'vue/require-default-prop': 'off',
      'vue/require-explicit-emits': 'error',
      'vue/component-tags-order': [
        'error',
        {
          order: ['script', 'template', 'style'],
        },
      ],
    },
  },

  // CEP/ExtendScript specific configuration
  {
    files: ['src/jsx/**/*.ts', 'src/jsx/**/*.js'],
    languageOptions: {
      globals: {
        // ExtendScript globals
        $: 'readonly',
        app: 'readonly',
        BridgeTalk: 'readonly',
        CSXSEvent: 'readonly',
        ExternalObject: 'readonly',
        File: 'readonly',
        Folder: 'readonly',
        // CEP globals
        window: 'readonly',
        alert: 'readonly',
        ExportOptionsPNG24: 'readonly',
        ExportType: 'readonly',
        DocumentColorSpace: 'readonly',
        ElementPlacement: 'readonly',
        SaveOptions: 'readonly',
      },
    },
    rules: {
      // Relaxed rules for ExtendScript environment
      'no-alert': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  // Node.js configuration files
  {
    files: ['vite.config.ts', 'vite.es.config.ts', 'cep.config.ts'],
    languageOptions: {
      globals: {
        __dirname: 'readonly',
        process: 'readonly',
      },
    },
  },

  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      // 'import/order': [
      //   'error',
      //   {
      //     // 对导入模块进行分组，分组排序规则如下
      //     groups: [
      //       'builtin', // 内置模块
      //       'external', // 外部模块
      //       'parent', //父节点依赖
      //       'sibling', //兄弟依赖
      //       'internal', //内部引用
      //       'index', // index文件
      //       'type', //类型文件
      //       'unknown',
      //     ],
      //     // 通过路径自定义分组
      //     pathGroups: [
      //       {
      //         pattern: '@/**', // 把@开头的应用放在external分组后面
      //         group: 'external',
      //         position: 'after',
      //       },
      //     ],
      //     // 是否开启独特组，用于区分自定义规则分组和其他规则分组
      //     distinctGroup: true,
      //     // 每个分组之间换行
      //     'newlines-between': 'always',
      //     // 相同分组排列规则 按字母升序排序
      //     alphabetize: { order: 'asc' },
      //   },
      // ],
    },
  },

  // General rules for all files
  {
    rules: {
      // Code style
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-unused-vars': 'off', // Handled by TypeScript
      'prefer-const': 'error',
      'no-var': 'error',

      // Import/Export
      'no-duplicate-imports': 'error',

      // Best practices
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',

      // TypeScript overrides
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },

  // Prettier integration (should be last)
  prettierConfig,

  // Ignore patterns
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '*.min.js',
      'vite.config.ts.timestamp-*',
      'coverage/**',
      '.nyc_output/**',
      // Adobe CEP third-party libraries
      'src/lib/**',
      'src/jsx/lib/**',
    ],
  },
];
