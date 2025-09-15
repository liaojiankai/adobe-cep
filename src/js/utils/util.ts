export function combineURLs(baseURL: string, relativeURL: string) {
  return relativeURL
    ? baseURL.replace(/\/?\/$/, '') + '/' + relativeURL.replace(/^\/+/, '')
    : baseURL;
}

export function generateRequestId() {
  let d = new Date().getTime(); // 获取当前时间的时间戳
  if (
    typeof performance !== 'undefined' &&
    typeof performance.now === 'function'
  ) {
    d += performance.now(); // 如果支持performance，则加上精确时间
  }
  return 'xxxxxxxxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (d + Math.random() * 16) % 16 | 0; // 生成随机数并和15做与操作确保值在0到15之间
    d = Math.floor(d / 16); // 减少时间戳的大小以用于下一个字符
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); // 根据UUID的规则替换x或y
  });
}

export function to<T>(fn: Promise<T>): Promise<[Error | null, T | null]> {
  return fn
    .then(data => [null, data] as [null, T])
    .catch(err => [err as Error, null] as [Error, null]);
}

export function generateSeed(
  min: number = 1,
  max: number = 2147483647
): number {
  if (min >= max) {
    throw new Error('min should be less than max');
  }
  return Math.floor(Math.random() * (max - min + 1)) + min;
}


  export function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }