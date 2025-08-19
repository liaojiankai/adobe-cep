export interface ProxyRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit | Buffer | string | null;
  data?: unknown; // 添加 data 字段，用于自动处理 FormData 和 JSON
  timeout?: number;
  params?: Record<string, unknown>;
}
