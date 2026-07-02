import { PropsWithChildren, useState } from 'react';
import Taro from '@tarojs/taro';
import * as Platform from './utils/platform';
import * as API from './utils/request/requestAPI';
import env from './config/env';
import './app.scss';

/**
 * 应用入口
 * -----------------------------------------------------------
 * 剥离后仅保留：
 *   1. 平台初始化（系统信息、网络状态监听、平台差异处理）
 *   2. 请求层的 header 注入钩子（token / 用户标识等）
 *   3. AppContext Provider（供业务通过 setGlobalState 扩展）
 *
 * 业务方接入姿势：
 *   - 需要在启动后拉取全局配置（协议、直播、开屏广告等），
 *     在 Taro.useLaunch 内追加即可，然后通过 setGlobalState 写入 Context。
 *   - 需要在每次请求前注入 token/用户 id，改写下方 API.setBeforeRequest 即可。
 */
function App({ children }: PropsWithChildren) {

  const [globalState, setGlobalState] = useState<Platform.Common.ProviderProps>({});

  Taro.useLaunch(() => {
    // 1. 平台初始化：系统信息、网络监听、平台差异化初始化
    Platform.Common.initialize();
    Platform.Wechat.appSystemInfo();

    // 2. 请求 header 注入示例（按业务需要自行扩展）
    API.setBeforeRequest((headers) => {
      const token = Taro.getStorageSync(env.storage.accessToken);
      if (token) headers[env.storage.accessToken] = token;
      return headers;
    });

    // 3. 需要拉取的全局数据请在此扩展，例：
    // API.GetAll('SomeGlobalConfig', {...}).then(res => setGlobalState(s => ({ ...s, config: res.data })));
    void setGlobalState;
  });

  return (
    <Platform.Common.AppContext.Provider value={globalState}>
      {children}
    </Platform.Common.AppContext.Provider>
  );
}

export default App;
