/**
 * 通用平台层（模板版）
 * ------------------------------------------------
 * 提供跨小程序 / H5 的通用胶水能力：
 * - 全局 Context（AppContext）供页面读写运行时全局状态
 * - initialize：初始化全局 globalData 结构，读取本地缓存的 token
 * - 全局参数读写工具（getGlobalParam / setGlobalParam / removeGlobalParam）
 * - 网络异常统一提示 networkHandler
 *
 * 说明：原项目中的会员、优惠券、积分、直播、扫码、图片上传等业务能力
 * 已从模板中移除。请业务方基于此模板按需实现自己的领域方法。
 */
import { createContext } from 'react';
import Taro from '@tarojs/taro';
import env from '../../config/env';

/**
 * 全局 Context 承载的 Provider 状态形状。
 * 业务方可以通过 declaration merging 或直接改写本类型来扩展字段。
 */
export interface ProviderProps {
  /** 当前登录用户唯一标识 */
  userKey?: string;
  /** 其它业务字段自行扩展 */
  [key: string]: any;
}

/** React Context：整个 App 的运行时状态 */
export const AppContext = createContext<ProviderProps>({});

/**
 * App 冷启动时调用一次
 * - 建立 globalData 骨架
 * - 从本地存储恢复登录 token / userKey
 */
export function initialize() {
  const app = Taro.getApp() as any;
  if (!app) return;
  app.globalData = app.globalData || {};

  try {
    const token = Taro.getStorageSync(env.storage.accessToken);
    const userKey = Taro.getStorageSync(env.storage.userKey);
    if (token) app.globalData[env.storage.accessToken] = token;
    if (userKey) app.globalData[env.storage.userKey] = userKey;
  } catch (e) { /* 首次启动缓存为空，静默 */ }
}

/**
 * 读取运行时全局参数（挂载在 Taro.getApp().globalData 上）
 * @param key 参数键
 */
export function getGlobalParam<T = any>(key: string): T | undefined {
  const app = Taro.getApp() as any;
  return app?.globalData?.[key];
}

/**
 * 写入运行时全局参数
 * @param key 参数键
 * @param value 参数值
 */
export function setGlobalParam<T = any>(key: string, value: T): void {
  const app = Taro.getApp() as any;
  if (!app) return;
  app.globalData = app.globalData || {};
  app.globalData[key] = value;
}

/**
 * 移除运行时全局参数
 * @param key 参数键
 */
export function removeGlobalParam(key: string): void {
  const app = Taro.getApp() as any;
  if (app?.globalData) delete app.globalData[key];
}

/**
 * 统一的网络错误提示
 * 建议 request 层在 catch 分支里调用本函数
 */
export function networkHandler(err?: any) {
  const message = (err && (err.errMsg || err.message)) || '网络异常，请稍后重试';
  Taro.showToast({ title: String(message).slice(0, 20), icon: 'none', duration: 1500 });
}
