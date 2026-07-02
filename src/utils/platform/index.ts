/**
 * 平台层入口
 * ------------------------------------------------
 * 使用方式：
 *   import * as Platform from '@/utils/platform';
 *   Platform.Common.initialize();
 *   Platform.Wechat.appSystemInfo();
 *   Platform.MD5.hex_md5('abc');
 */
export * as Common from './common';
export * as Wechat from './wechat';
export * as MD5 from './md5';
