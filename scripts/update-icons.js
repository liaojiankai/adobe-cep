#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 读取 images 文件夹中的所有 PNG 文件
const imagesDir = path.join(__dirname, '../src/js/assets/images');
const iconTsPath = path.join(__dirname, '../src/js/components/icon.ts');

// 获取所有 PNG 文件
const files = fs.readdirSync(imagesDir)
  .filter(file => file.endsWith('.png'))
  .map(file => file.replace('.png', ''))
  .map(fileName => 
    fileName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('')
  )
  .sort();

// 生成类型定义
const typeDefinition = files.map(name => `  | '${name}'`).join('\n');

// 读取现有的 icon.ts 文件
let content = fs.readFileSync(iconTsPath, 'utf8');

// 替换类型定义部分
const typeRegex = /export type IconName =[\s\S]*?;/;
const newTypeDefinition = `export type IconName =\n${typeDefinition};`;

content = content.replace(typeRegex, newTypeDefinition);

// 写回文件
fs.writeFileSync(iconTsPath, content);

console.log('✅ 图标类型定义已更新！');
console.log('📋 当前图标列表：');
files.forEach(name => console.log(`   - ${name}`));
