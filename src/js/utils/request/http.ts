import { http, https, url as urlLib } from '@lib/cep/node';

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

const processFormData = async (
  data: FormData
): Promise<{ body: Buffer; headers: Record<string, string> }> => {
  const boundary = '----formdata-boundary-' + Math.random().toString(36);
  const headers: Record<string, string> = {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
  };

  // 构建multipart body
  let multipartBody = '';
  for (const [key, value] of data.entries()) {
    multipartBody += `--${boundary}\r\n`;
    if (value instanceof File) {
      multipartBody += `Content-Disposition: form-data; name="${key}"; filename="${value.name}"\r\n`;
      multipartBody += `Content-Type: ${value.type || 'application/octet-stream'}\r\n\r\n`;

      try {
        const fileBuffer = Buffer.from(await value.arrayBuffer());
        multipartBody += fileBuffer.toString('binary') + '\r\n';
      } catch (error) {
        console.error('Error reading file:', error);
        multipartBody += '\r\n';
      }
    } else {
      multipartBody += `Content-Disposition: form-data; name="${key}"\r\n\r\n`;
      multipartBody += String(value) + '\r\n';
    }
  }
  multipartBody += `--${boundary}--\r\n`;

  return {
    body: Buffer.from(multipartBody, 'binary'),
    headers,
  };
};

export const proxyRequest = async (
  url: string,
  options: ProxyRequestOptions = {}
): Promise<{
  statusCode: number;
  headers: Record<string, string>;
  data: any;
}> => {
  const {
    method = 'GET',
    headers = {},
    body = null,
    data,
    timeout = 30 * 1000,
    params,
  } = options;

  const finalUrl = buildURL(url, params);

  return new Promise((resolve, reject) => {
    (async () => {
      try {
        const { hostname, pathname, search, port, protocol } = new urlLib.URL(
          finalUrl
        );
        const isHttps = protocol === 'https:';
        const lib = isHttps ? https : http;

        let finalBody: string | Buffer | null = null;

        // Convert BodyInit types to Node.js compatible types
        if (body) {
          if (typeof body === 'string') {
            finalBody = body;
          } else if (body instanceof Buffer) {
            finalBody = body;
          } else if (body instanceof ArrayBuffer) {
            finalBody = Buffer.from(body);
          } else if (body instanceof Uint8Array) {
            finalBody = Buffer.from(body);
          } else if (body instanceof FormData) {
            // FormData will be handled by the data processing logic below
            finalBody = null;
          } else {
            // For other BodyInit types, convert to string
            finalBody = String(body);
          }
        }
        let finalHeaders: Record<string, string> = {
          'User-Agent': 'CEP-ProxyRequest/1.0',
          ...headers,
        };

        if (data !== undefined) {
          if (data instanceof FormData) {
            const formDataResult = await processFormData(data);
            finalBody = formDataResult.body;
            finalHeaders = { ...finalHeaders, ...formDataResult.headers };
          } else {
            finalBody = typeof data === 'string' ? data : JSON.stringify(data);
            finalHeaders['Content-Type'] = 'application/json';
          }
        }

        const requestHeaders: Record<string, string> = finalHeaders;

        if (finalBody) {
          const bodyBuffer = Buffer.isBuffer(finalBody)
            ? finalBody
            : Buffer.from(finalBody, 'utf8');
          requestHeaders['Content-Length'] = bodyBuffer.length.toString();
        }

        const requestOptions = {
          hostname,
          port: port || (isHttps ? 443 : 80),
          path: pathname + search,
          method: method.toUpperCase(),
          headers: requestHeaders,
          timeout,
        };

        const req = lib.request(requestOptions, res => {
          let data = '';

          // 设置编码
          res.setEncoding('utf8');

          // 收集响应数据
          res.on('data', chunk => {
            data += chunk;
          });

          // 响应结束
          res.on('end', () => {
            let processedData: any = data;

            const contentType = res.headers['content-type'] || '';

            if (contentType.includes('application/json')) {
              try {
                processedData = JSON.parse(data);
              } catch (error) {
                console.warn('Failed to parse JSON response:', error);
                processedData = data;
              }
            } else if (contentType.includes('text/')) {
              // 文本类型保持字符串
              processedData = data;
            } else {
              // 其他类型尝试解析JSON，失败则返回原数据
              try {
                processedData = JSON.parse(data);
              } catch {
                processedData = data;
              }
            }

            resolve({
              statusCode: res.statusCode || 0,
              headers: res.headers as Record<string, string>,
              data: processedData,
            });
          });

          res.on('error', err => {
            reject(new Error(`Response error: ${err.message}`));
          });
        });

        req.on('error', err => {
          reject(new Error(`Request error: ${err.message}`));
        });

        req.on('timeout', () => {
          req.destroy();
          reject(new Error(`Request timeout after ${timeout}ms`));
        });

        if (finalBody) {
          const bodyBuffer = Buffer.isBuffer(finalBody)
            ? finalBody
            : Buffer.from(finalBody, 'utf8');
          req.write(bodyBuffer);
        }

        req.end();
      } catch (error) {
        reject(
          new Error(
            `Invalid URL or request setup: ${error instanceof Error ? error.message : String(error)}`
          )
        );
      }
    })();
  });
};

// 创建一个带有基础配置的实例
export const createProxy = (baseConfig: Partial<ProxyRequestOptions>) => {
  return {
    request: async (url: string, options?: ProxyRequestOptions) => {
      console.log('baseConfig:', baseConfig);
      return proxyRequest(url, { ...baseConfig, ...options });
    },
    // get: (url: string, options?: Omit<ProxyRequestOptions, 'method'>) => {
    //   return proxyRequest(url, { ...baseConfig, ...options, method: 'GET' });
    // },
    // post: async (
    //   url: string,
    //   data?: any,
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
    //   data?: any,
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
    //   data?: any,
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
