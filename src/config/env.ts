/**
 * 全局环境配置
 * ------------------------------------------------
 * server / apiKey 支持通过环境变量注入（.env / .env.local）：
 *   TARO_APP_SERVER=https://api.example.com
 *   TARO_APP_API_KEY=xxxx
 *
 * 如果不使用环境变量，也可以直接改本文件的默认值。
 */
const env = {
  /** 后端接口 base URL */
  server: process.env.TARO_APP_SERVER || 'http://localhost:5050',

  /** API Key（如后端要求） */
  apiKey: process.env.TARO_APP_API_KEY || '',

  /** 本地存储的键名约定 */
  storage: {
    /** access-token 存储键 */
    accessToken: 'access-token',
    /** 当前登录用户唯一标识存储键 */
    userKey: 'userKey'
  }
} as const;

export default env;
