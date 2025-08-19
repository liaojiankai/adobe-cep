// 浏览器 fetch 的实现类
import { ProxyRequestOptions } from './type';

const buildURL = (url: string, params?: Record<string, unknown>): string => {
  if (!params || Object.keys(params).length === 0) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  if (queryString) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}${queryString}`;
  }

  return url;
};

export const proxyRequest = async (
  url: string,
  options: ProxyRequestOptions = {}
): Promise<{
  statusCode: number;
  headers: Record<string, string>;
  data: unknown;
}> => {
  const {
    method = 'GET',
    headers = {},
    body,
    data,
    timeout = 30 * 1000,
    params,
  } = options;

  const finalUrl = buildURL(url, params);

  // 构建 fetch 选项
  const fetchOptions: RequestInit = {
    method: method.toUpperCase(),
    headers: {
      'User-Agent': 'CEP-ProxyRequest/1.0',
      ...headers,
    },
  };

  // 处理请求体
  if (data !== undefined) {
    if (data instanceof FormData) {
      fetchOptions.body = data;
      // FormData 会自动设置 Content-Type，包括 boundary
    } else if (typeof data === 'string') {
      fetchOptions.body = data;
    } else {
      fetchOptions.body = JSON.stringify(data);
      (fetchOptions.headers as Record<string, string>)['Content-Type'] =
        'application/json';
    }
  } else if (body) {
    fetchOptions.body = body as any;
  }

  // 设置超时
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  fetchOptions.signal = controller.signal;

  try {
    const response = await fetch(finalUrl, fetchOptions);
    clearTimeout(timeoutId);

    // 处理响应数据
    const contentType = response.headers.get('content-type') || '';
    let processedData: unknown;

    if (contentType.includes('application/json')) {
      try {
        processedData = await response.json();
      } catch {
        processedData = await response.text();
      }
    } else if (contentType.includes('text/')) {
      processedData = await response.text();
    } else {
      // 尝试解析JSON，失败则返回text
      const text = await response.text();
      try {
        processedData = JSON.parse(text);
      } catch {
        processedData = text;
      }
    }

    // 转换headers格式
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      statusCode: response.status,
      headers: responseHeaders,
      data: processedData,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeout}ms`);
    }
    throw new Error(
      `Fetch failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
};

// 创建一个带有基础配置的实例
export const createProxy = (baseConfig: Partial<ProxyRequestOptions>) => {
  return {
    request: async (url: string, options?: ProxyRequestOptions) => {
      return proxyRequest(url, { ...baseConfig, ...options });
    },
    // get: (url: string, options?: Omit<ProxyRequestOptions, 'method'>) => {
    //   return proxyRequest(url, { ...baseConfig, ...options, method: 'GET' });
    // },
    // post: async (
    //   url: string,
    //   data?: unknown,
    //   options?: Omit<ProxyRequestOptions, 'method' | 'body' | 'data' | 'params'>
    // ) => {
    //   return proxyRequest(url, {
    //     ...baseConfig,
    //     ...options,
    //     method: 'POST',
    //     data,
    //   });
    // },
    // put: async (
    //   url: string,
    //   data?: unknown,
    //   options?: Omit<ProxyRequestOptions, 'method' | 'body' | 'data' | 'params'>
    // ) => {
    //   return proxyRequest(url, {
    //     ...baseConfig,
    //     ...options,
    //     method: 'PUT',
    //     data,
    //   });
    // },
    // patch: async (
    //   url: string,
    //   data?: unknown,
    //   options?: Omit<ProxyRequestOptions, 'method' | 'body' | 'data' | 'params'>
    // ) => {
    //   return proxyRequest(url, {
    //     ...baseConfig,
    //     ...options,
    //     method: 'PATCH',
    //     data,
    //   });
    // },
    // delete: (url: string, options?: Omit<ProxyRequestOptions, 'method'>) => {
    //   return proxyRequest(url, { ...baseConfig, ...options, method: 'DELETE' });
    // },
  };
};
