/**
 * 微信小程序平台适配层（通用模板版）
 * ------------------------------------------------
 * 只保留通用的启动流程 API：
 * - initialize：入口，负责 appUpgrade / appSystemInfo / appLaunchParamInfo / appAuthorize
 * - appUpgrade：检测新版本并触发下一次冷启动更新
 * - appSystemInfo：读取胶囊按钮 & 系统信息，输出自定义顶部导航布局参数
 * - appLaunchParamInfo：解析启动场景（scene / query / referrerInfo）
 * - appAuthorize：读取用户当前 setting 授权状态
 *
 * 说明：
 *  - 本文件中的 API 大多为微信小程序专属，H5 端会走 taro-h5 的
 *    `temporarilyNotSupport` shim，在 dev 环境会返回 rejected Promise。
 *    因此调用前先用 `process.env.TARO_ENV` 编译期常量过滤，避免抛出
 *    unhandled rejection。
 *  - 业务相关的登录 / 支付 / 定位 / 客服等能力已被移除，请自行按需扩展。
 */
import Taro from '@tarojs/taro';

/** 是否运行在原生小程序端（编译期常量，由 Taro 注入） */
const isMiniProgram = process.env.TARO_ENV !== 'h5' && process.env.TARO_ENV !== 'rn';

/** 静默吞掉可能返回的 rejected Promise，防止污染全局 unhandledrejection */
function swallowMaybePromise(result: any) {
  if (result && typeof result.then === 'function' && typeof result.catch === 'function') {
    result.catch(() => { /* noop */ });
  }
}

/** 由业务方在启动时调用一次即可 */
export function initialize() {
  appUpgrade();
  appSystemInfo();
  appLaunchParamInfo();
  appAuthorize();
}

/**
 * 版本自动更新
 * 用户下一次冷启动时应用新版本
 */
export function appUpgrade() {
  if (!isMiniProgram) return;
  if (!Taro.getUpdateManager) return;
  const updateManager = Taro.getUpdateManager();
  updateManager.onCheckForUpdate(() => { /* 有新版本可用时 hasUpdate=true */ });
  updateManager.onUpdateReady(() => { updateManager.applyUpdate(); });
  updateManager.onUpdateFailed(() => { /* 新版本下载失败 */ });
}

/**
 * 读取胶囊按钮 & 系统信息，计算自定义顶部导航布局
 * 结果写入 globalData.systemInfo，供 PageHeader 使用
 */
export function appSystemInfo() {
  try {
    let menuButton: any;
    if (isMiniProgram && Taro.getMenuButtonBoundingClientRect) {
      const rect: any = Taro.getMenuButtonBoundingClientRect();
      // H5 shim 会返回 rejected Promise；小程序端返回对象。做一次防御。
      if (rect && typeof rect.then === 'function') {
        swallowMaybePromise(rect);
      } else {
        menuButton = rect;
      }
    }
    const systemInfo = Taro.getSystemInfoSync();
    const app = Taro.getApp() as any;
    if (app && app.globalData) {
      app.globalData.systemInfo = {
        menuButton,
        statusBarHeight: systemInfo.statusBarHeight,
        screenWidth: systemInfo.screenWidth,
        screenHeight: systemInfo.screenHeight,
        windowWidth: systemInfo.windowWidth,
        windowHeight: systemInfo.windowHeight,
        pixelRatio: systemInfo.pixelRatio,
        platform: systemInfo.platform,
        system: systemInfo.system,
        SDKVersion: systemInfo.SDKVersion
      };
    }
  } catch (e) { /* H5 / RN 等环境下不可用，静默 */ }
}

/**
 * 读取启动参数（scene / query / referrerInfo）
 * 结果写入 globalData.launchParamInfo，供业务分场景处理
 */
export function appLaunchParamInfo() {
  if (!isMiniProgram) return;
  try {
    const launchInfo = Taro.getLaunchOptionsSync?.();
    const app = Taro.getApp() as any;
    if (app && app.globalData) {
      app.globalData.launchParamInfo = launchInfo || {};
    }
  } catch (e) { /* noop */ }
}

/**
 * 读取当前小程序的授权状态
 * 结果写入 globalData.authSetting
 */
export function appAuthorize() {
  if (!isMiniProgram) return;
  const p: any = Taro.getSetting?.({
    success: (res) => {
      const app = Taro.getApp() as any;
      if (app && app.globalData) {
        app.globalData.authSetting = res.authSetting || {};
      }
    }
  });
  // Taro.getSetting 也会返回 Promise，兜底一次 catch
  swallowMaybePromise(p);
}
