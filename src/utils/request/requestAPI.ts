/**
 * 通用后端请求层（模板版）
 * ------------------------------------------------
 * 本层沿用原项目的查询 DSL（详见 ./types.ts），
 * 但已剥离业务耦合：
 *  - server / apiKey 全部从 `config/env.ts` 注入
 *  - 请求头的鉴权字段由业务方通过 `setBeforeRequest` 钩子注入
 *  - 401 会自动刷新 access-token 并重试一次
 *
 * 使用方式：
 *   import * as API from '@/utils/request/requestAPI';
 *   API.setBeforeRequest((headers) => {
 *     headers['userKey'] = Taro.getStorageSync('userKey') || '';
 *     return headers;
 *   });
 *   const res = await API.GetAll<Product>('Product', { showFields: [], queryParam, sortParams: [] });
 */
import Taro from '@tarojs/taro';
import env from '../../config/env';
import type {
  BeforeRequestHook,
  GetAllParam,
  GetParam,
  GroupByParam,
  LimitParam,
  LockResult,
  queryParam,
  ResponsePackage
} from './types';

export * from './types';

/** 从 env.ts 导出的 server 常量，业务侧可能拼接 CDN 前缀等场景使用 */
export const server = env.server;
const apiKey = env.apiKey;
const accessTokenName = env.storage.accessToken;

let beforeRequestHook: BeforeRequestHook | null = null;

/**
 * 注册请求头预处理钩子
 * 业务方在 App 启动时调用一次即可
 * @param hook 接收 headers 对象，返回处理后的 headers
 */
export function setBeforeRequest(hook: BeforeRequestHook) {
  beforeRequestHook = hook;
}

/**
 * 获取 access-token 并写入本地存储
 * @internal 由 401 自动重试路径调用
 */
async function getAccessToken() {
  const response = await Taro.request({
    url: `${server}/api/Authorization/GetAccessToken?apiKey=${apiKey}`,
    method: 'GET'
  });
  if (response.statusCode === 200) {
    const responsePackage = response.data as ResponsePackage<string>;
    if (!responsePackage.status) {
      Taro.showToast({ title: '请求错误', icon: 'none', mask: false, duration: 3000 });
      return;
    }
    Taro.setStorageSync(accessTokenName, responsePackage.data);
  }
}

/**
 * 发起通用 POST 请求
 * @param api    形如 `/api/Product/GetAll` 的接口路径
 * @param type   保留字段（沿用原项目签名，实际统一走 POST）
 * @param params 请求体
 */
export async function request<T>(
  api: string,
  type: 'GET' | 'POST',
  params: any
): Promise<ResponsePackage<T> | undefined> {
  let headers: Record<string, any> = { 'content-type': 'application/json' };
  headers[accessTokenName] = Taro.getStorageSync(accessTokenName);

  if (beforeRequestHook) {
    headers = (await beforeRequestHook(headers)) || headers;
  }

  const response = await Taro.request({
    url: `${server}${api}`,
    method: 'POST',
    header: headers,
    data: params
  });

  let responsePackage = response.data as ResponsePackage<T>;

  if (response.statusCode === 401) {
    await getAccessToken();
    return request<T>(api, type, params);
  }
  if (response.statusCode === 403 || response.statusCode === 404) {
    Taro.clearStorageSync();
    Taro.showToast({
      title: responsePackage?.message || '未授权',
      icon: 'none',
      mask: false,
      duration: 3000
    });
    return;
  }
  if (!responsePackage.status) {
    Taro.showToast({
      title: responsePackage.message,
      icon: 'none',
      mask: false,
      duration: 3000
    });
    return responsePackage;
  }
  return responsePackage;
}

/**
 * 根据参数查询单条数据
 * @param api    模块名，如 `Product`
 * @param params 查询参数
 */
export async function Get<T>(api: string, params: GetParam) {
  return request<T>(`/api/${api}/Get`, 'POST', params);
}

/**
 * 根据参数查询多条数据
 * @param api    模块名
 * @param params 查询参数
 */
export async function GetAll<T>(api: string, params: GetAllParam) {
  return request<T>(`/api/${api}/GetAll`, 'POST', params);
}

/**
 * 根据参数查询单条数据并附加关联数据
 * @param api    模块名
 * @param params 查询参数
 */
export async function GetOneMany<T>(api: string, params: GetParam) {
  return request<T>(`/api/${api}/GetOneMany`, 'POST', params);
}

/**
 * 根据参数查询单条数据并锁定（禁止删除、更新）直至解除锁定
 * @param api    模块名
 * @param params 查询参数
 */
export async function Lock<T>(api: string, params: GetParam) {
  return request<T>(`/api/${api}/Lock`, 'POST', params);
}

/**
 * 解除锁定
 * @param api    模块名
 * @param params 锁定结果
 */
export async function UnLock<T>(api: string, params: LockResult<T>) {
  return request<T>(`/api/${api}/UnLock`, 'POST', params);
}

/**
 * 创建单条数据
 */
export async function Insert<T>(api: string, params: T) {
  return request<T>(`/api/${api}/Insert`, 'POST', params);
}

/**
 * 批量创建
 */
export async function InsertMany<T>(api: string, params: Array<T>) {
  return request<T[]>(`/api/${api}/InsertMany`, 'POST', params);
}

/**
 * 更新
 * 返回 { locked, finished }：locked 表示被其它端锁定未更新的记录
 */
export async function Update<T>(api: string, params: Array<T>) {
  return request<{ locked: T[]; finished: T[] }>(`/api/${api}/Update`, 'POST', params);
}

/**
 * 按条件删除
 */
export async function Remove<T>(api: string, params: queryParam) {
  return request<T>(`/api/${api}/Delete`, 'POST', params);
}

/**
 * 分页/范围查询
 */
export async function Limit<T>(api: string, params: LimitParam) {
  return request<T>(`/api/${api}/Limit`, 'POST', params);
}

/**
 * 按条件求总数
 */
export async function Count<T>(api: string, params: queryParam) {
  return request<T>(`/api/${api}/Count`, 'POST', params);
}

/**
 * 分组查询：返回 [{ key, data: [...] }]
 */
export async function GroupBy<TMaster, TDetail>(api: string, params: GroupByParam) {
  return request<{ key: TMaster; data: TDetail[] }[]>(`/api/${api}/GroupBy`, 'POST', params);
}
