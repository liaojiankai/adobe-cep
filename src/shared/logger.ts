/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
import { ns } from './shared';

// 检查是否在CEP环境中
const isCEPEnvironment = typeof window !== 'undefined' && (window as any).cep;

// 动态导入文件系统模块
let fs: any = null;
let path: any = null;
let os: any = null;

if (isCEPEnvironment) {
  try {
    fs = require('fs');
    path = require('path');
    os = require('os');
  } catch {
    console.warn('Node.js模块加载失败，文件日志被禁用');
  }
}

// 日志级别
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

// 日志配置
export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableTimestamp: boolean;
}

// 默认配置
const defaultConfig: LoggerConfig = {
  level: LogLevel.INFO,
  enableConsole: true,
  enableTimestamp: true,
};

class Logger {
  private config: LoggerConfig;
  private logBuffer: string[] = [];
  private writeBuffer: string[] = []; // 待写入文件的缓存区
  private logFilePath: string | null = null;
  private maxFileSize: number = 5 * 1024 * 1024; // 5MB
  private flushInterval: number = 5 * 1000; // 5秒刷新一次
  private flushTimer: NodeJS.Timeout | null = null;
  private MAX_BUFFER_SIZE: number = 100; // 缓冲区大小

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.initializeLogPath();

    // 启动定时刷新
    this.startFlushTimer();

    // 记录初始化信息
    if (this.logFilePath) {
      this.info('Logger已初始化，文件日志已启用');
      this.info(`文件轮换策略: 最大5MB，备份文件: main.old.log`);
      this.info(`缓存策略: ${this.flushInterval / 1000}秒批量写入`);
    }
  }

  // 简单的日志路径初始化
  private initializeLogPath() {
    if (isCEPEnvironment && fs && path && os) {
      try {
        const homeDir = os.homedir();
        const platform = os.platform();

        let logDir: string;
        if (platform === 'darwin') {
          // macos 路径 /Users/username/Library/Logs/Adobe/CEP
          logDir = path.join(homeDir, 'Library', 'Logs', 'Adobe', 'CEP', ns);
        } else {
          // windows 路径 C:\Users\username\AppData\Local\Adobe\CEP\logs
          logDir = path.join(
            homeDir,
            'AppData',
            'Local',
            'Adobe',
            'CEP',
            ns,
            'logs'
          );
        }

        if (!fs.existsSync(logDir)) {
          fs.mkdirSync(logDir, { recursive: true });
        }

        this.logFilePath = path.join(logDir, 'main.log');
      } catch (error) {
        console.warn('initializeLogPath err:', error);
        this.logFilePath = null;
      }
    }
  }

  public setLevel(level: LogLevel) {
    this.config.level = level;
  }

  public enableFileLogging(_enable: boolean) {
    console.log('文件日志始终启用');
  }

  private getTimestamp(): string {
    if (!this.config.enableTimestamp) return '';
    return `[${new Date().toISOString().replace('T', ' ').substring(0, 19)}]`;
  }

  // 格式化消息
  private formatMessage(
    level: string,
    message: string,
    ...args: any[]
  ): string {
    const timestamp = this.getTimestamp();
    const argsStr =
      args.length > 0
        ? ' ' +
          args
            .map(arg =>
              typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
            )
            .join(' ')
        : '';

    return `${timestamp}[${level}] ${message}${argsStr}`;
  }

  // 输出到控制台
  private outputToConsole(level: string, message: string, args: any[]) {
    if (!this.config.enableConsole) return;

    switch (level) {
      case 'DEBUG':
        console.debug(message, ...args);
        break;
      case 'INFO':
        console.info(message, ...args);
        break;
      case 'WARN':
        console.warn(message, ...args);
        break;
      case 'ERROR':
        console.error(message, ...args);
        break;
      default:
        console.log(message, ...args);
    }
  }

  // 启动定时刷新器
  private startFlushTimer() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flushWriteBuffer();
    }, this.flushInterval);
  }

  // 停止定时刷新器
  private stopFlushTimer() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  // 批量刷新写入缓存区到文件
  private flushWriteBuffer() {
    if (!this.logFilePath || !fs || this.writeBuffer.length === 0) return;

    try {
      // 在写入前检查是否需要轮换文件
      this.rotateLogFileIfNeeded();

      // 批量写入所有缓存的日志
      const content = this.writeBuffer.join('\n') + '\n';
      fs.appendFileSync(this.logFilePath, content, 'utf8');

      // 清空写入缓存区
      this.writeBuffer = [];
    } catch (error) {
      console.warn('批量写入日志文件失败:', error);
    }
  }

  // 检查文件大小并轮换日志文件
  private rotateLogFileIfNeeded() {
    if (!this.logFilePath || !fs) return;

    try {
      // 检查文件是否存在且超过最大大小
      if (fs.existsSync(this.logFilePath)) {
        const stats = fs.statSync(this.logFilePath);
        if (stats.size >= this.maxFileSize) {
          // 获取目录和文件名
          const logDir = path.dirname(this.logFilePath);
          const backupPath = path.join(logDir, 'main.old.log');

          // 如果备份文件已存在，先删除它
          if (fs.existsSync(backupPath)) {
            fs.unlinkSync(backupPath);
          }

          // 将当前日志文件重命名为备份文件
          fs.renameSync(this.logFilePath, backupPath);

          console.log(`日志文件已轮换: ${this.logFilePath} -> ${backupPath}`);
        }
      }
    } catch (error) {
      console.warn('日志文件轮换失败:', error);
    }
  }

  // 添加日志到写入缓存区
  private writeToFile(message: string) {
    if (!this.logFilePath || !fs) return;

    // 添加到写入缓存区
    this.writeBuffer.push(message);

    // 如果缓存区过大，立即刷新
    if (this.writeBuffer.length >= this.MAX_BUFFER_SIZE) {
      this.flushWriteBuffer();
    }
  }

  // 核心日志方法
  private log(
    level: LogLevel,
    levelName: string,
    message: string,
    ...args: any[]
  ) {
    // 检查日志级别
    if (level < this.config.level) return;

    const formattedMessage = this.formatMessage(levelName, message, ...args);

    // 输出到控制台
    this.outputToConsole(levelName, formattedMessage, args);

    // 写入文件
    this.writeToFile(formattedMessage);

    // 添加到缓冲区
    this.logBuffer.push(formattedMessage);

    // 限制缓冲区大小
    if (this.logBuffer.length > 500) {
      this.logBuffer = this.logBuffer.slice(-250);
    }
  }

  // 公共日志方法
  public debug(message: string, ...args: any[]) {
    this.log(LogLevel.DEBUG, 'DEBUG', message, ...args);
  }

  public info(message: string, ...args: any[]) {
    this.log(LogLevel.INFO, 'INFO', message, ...args);
  }

  public warn(message: string, ...args: any[]) {
    this.log(LogLevel.WARN, 'WARN', message, ...args);
  }

  public error(message: string, ...args: any[]) {
    this.log(LogLevel.ERROR, 'ERROR', message, ...args);
  }

  // 获取日志缓冲区
  public getLogBuffer(): string[] {
    return [...this.logBuffer];
  }

  // 清空缓冲区
  public clearBuffer() {
    this.logBuffer = [];
  }

  // 获取日志文件路径
  public getLogFilePath(): string | null {
    return this.logFilePath;
  }

  // 获取日志状态信息
  public getLogStatus() {
    let currentFileSize = 0;
    let backupFileExists = false;

    if (this.logFilePath && fs) {
      try {
        if (fs.existsSync(this.logFilePath)) {
          const stats = fs.statSync(this.logFilePath);
          currentFileSize = stats.size;
        }

        const logDir = path.dirname(this.logFilePath);
        const backupPath = path.join(logDir, 'main.old.log');
        backupFileExists = fs.existsSync(backupPath);
      } catch (error) {
        console.warn('获取文件状态失败:', error);
      }
    }

    return {
      logFilePath: this.logFilePath,
      bufferCount: this.logBuffer.length,
      writeBufferCount: this.writeBuffer.length, // 待写入缓存区数量
      fileWritingEnabled: true,
      consoleEnabled: this.config.enableConsole,
      currentLevel: this.config.level,
      currentFileSize: currentFileSize,
      maxFileSize: this.maxFileSize,
      backupFileExists: backupFileExists,
      fileSizePercent:
        this.maxFileSize > 0
          ? Math.round((currentFileSize / this.maxFileSize) * 100)
          : 0,
      flushInterval: this.flushInterval,
    };
  }

  // 手动触发文件轮换（用于测试）
  public forceRotate() {
    if (!this.logFilePath || !fs) return false;

    try {
      const logDir = path.dirname(this.logFilePath);
      const backupPath = path.join(logDir, 'main.old.log');

      // 如果主日志文件存在，进行轮换
      if (fs.existsSync(this.logFilePath)) {
        // 如果备份文件已存在，先删除它
        if (fs.existsSync(backupPath)) {
          fs.unlinkSync(backupPath);
        }

        // 将当前日志文件重命名为备份文件
        fs.renameSync(this.logFilePath, backupPath);

        console.log(`手动轮换日志文件: ${this.logFilePath} -> ${backupPath}`);
        return true;
      }
      return false;
    } catch (error) {
      console.warn('手动轮换文件失败:', error);
      return false;
    }
  }

  // 手动刷新写入缓存区
  public flushBuffer(): boolean {
    try {
      this.flushWriteBuffer();
      return true;
    } catch (error) {
      console.warn('手动刷新缓存失败:', error);
      return false;
    }
  }

  // 设置刷新间隔
  public setFlushInterval(interval: number) {
    this.flushInterval = Math.max(1000, interval); // 最少1秒
    this.startFlushTimer(); // 重启定时器
  }

  // 销毁logger（清理资源）
  public destroy() {
    // 刷新所有待写入的日志
    this.flushWriteBuffer();

    // 停止定时器
    this.stopFlushTimer();

    console.log('Logger已销毁，所有缓存已刷新');
  }
}

// 创建默认实例
export const logger = new Logger();

// 便捷函数
export const log = {
  debug: (message: string, ...args: any[]) => logger.debug(message, ...args),
  info: (message: string, ...args: any[]) => logger.info(message, ...args),
  warn: (message: string, ...args: any[]) => logger.warn(message, ...args),
  error: (message: string, ...args: any[]) => logger.error(message, ...args),
  setLevel: (level: LogLevel) => logger.setLevel(level),
  getBuffer: () => logger.getLogBuffer(),
  clearBuffer: () => logger.clearBuffer(),
  getLogFilePath: () => logger.getLogFilePath(),
  getStatus: () => logger.getLogStatus(),
  forceRotate: () => logger.forceRotate(),
  flushBuffer: () => logger.flushBuffer(),
  setFlushInterval: (interval: number) => logger.setFlushInterval(interval),
  destroy: () => logger.destroy(),
};

// 开发模式自动启用DEBUG
if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
  logger.setLevel(LogLevel.DEBUG);
}

// 在应用退出时自动刷新缓存
if (isCEPEnvironment && typeof window !== 'undefined') {
  // CEP环境
  window.addEventListener('beforeunload', () => {
    logger.flushBuffer();
  });
}

if (typeof process !== 'undefined') {
  // Node.js环境
  process.on('exit', () => {
    logger.flushBuffer();
  });

  process.on('SIGINT', () => {
    logger.destroy();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    logger.destroy();
    process.exit(0);
  });
}
