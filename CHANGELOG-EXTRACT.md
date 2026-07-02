# CHANGELOG-EXTRACT

记录本模板从原电商小程序项目中抽离的过程与决策，方便未来回溯。

## 抽离原则

1. **只保留通用能力**：任何具体业务（会员、优惠券、积分、直播、扫码、OSS 上传、品牌、活动、购物袋、商品、评论、订单等）一律移除。
2. **配置外置**：所有可能因项目而异的常量都改从 `src/config/env.ts` 或 `.env.local` 注入。
3. **零硬编码鉴权**：请求头的鉴权字段由业务侧通过 `API.setBeforeRequest()` 钩子注入。
4. **零业务资源**：所有 png/jpg 图片、iconfont 内嵌字体、模型定义、业务模块页面全部剔除。
5. **示例页面自给自足**：`list-demo` 使用静态 `dataSource`，无需后端也能跑通。

## 保留的部分

### 构建配置

- `config/index.js` / `dev.js` / `prod.js`：从原项目复制，`projectName` 改为 `taro-starter`，保留 `prebundle exclude: ['taro-ui']` 的关键设置，移除 RN 相关配置
- `babel.config.js`：完整保留
- `tsconfig.json`：完整保留
- `project.config.json`：结构保留，`appid` 改为 `touristappid` 占位

### 平台层 `src/utils/platform/`

- `common.ts`：只保留 `initialize` / `AppContext` / `ProviderProps` / `getGlobalParam` / `setGlobalParam` / `removeGlobalParam` / `networkHandler`
- `wechat.ts`：只保留 `initialize` / `appUpgrade` / `appSystemInfo` / `appLaunchParamInfo` / `appAuthorize`
- `md5.ts`：verbatim 保留 Paul Johnston 的 MD5 实现（BSD License）
- `index.ts`：barrel 导出

### 请求层 `src/utils/request/`

- `types.ts`：从原 `requestAPI.ts` 中拆分出所有 DSL 类型（`queryParam` / `Comparison` / `SubLogical` / `SortParam` / `GetParam` / `GetAllParam` / `LimitParam` / `GroupByParam` / `ResponsePackage` / `LockResult`）
- `requestAPI.ts`：保留全部 CRUD 方法（Get / GetAll / GetOneMany / Lock / UnLock / Insert / InsertMany / Update / Remove / Limit / Count / GroupBy），改造为通过 `setBeforeRequest` 钩子注入鉴权头
- 401 自动刷新 access-token 并重试的行为保留

### 通用组件 `src/components/`

- `PageContainer`：**重度剥离**。删除 ADLaunch 开屏广告轮播、系统皮肤饱和度滤镜、`receiveMemberCouponPhysical` / `scanQRCodePromotionRegistration` / `scanQRCodeArticleInfo` 自动触发、`execPointsRules` 分享积分、直播悬浮按钮、shopPoster；`useShareAppMessage` 简化为不注入 `shareMemberNo`；`useReady` 中的 `systemStyleSetting` 皮肤查询移除
- `PageHeader`：完整保留（依赖 `systemInfo` 全局参数）
- `TabbarTools`：完整保留
- `List` + `listLayout`：完整保留（分页/刷新/加载更多/单双列布局）

### 自定义 TabBar `src/custom-tab-bar/`

- 保留 class 组件形态和 `setCurrentActive` 方法
- 原来 5 个业务项（home / brands / activity / mybag / my）改为 2 个占位项（home / my），图标改用通用图标

### 样式基座 `src/assets/`

- `styleConfig.scss`：完整保留全部 SCSS 变量
- `iconfont.scss`：**删除全部 60+ 业务图标** + 内嵌 woff2 字体，只保留 8 个通用图标类名（left / right / close / add / subtract / search / selected / info），并附上"到 iconfont.cn 追加字体"的指引注释
- `app.scss`：删除品牌图 / 登录页背景 / at-indexes 覆盖 / taro_html 覆盖；`.c-loading` 从依赖 `logo_simple.png` 的图片旋转改为纯 CSS 边框旋转

### 示例页面 `src/pages/`

- `home`：首页占位，展示 PageContainer + 自定义 TabBar 联动
- `list-demo`：静态数据的列表示例（无需后端）
- `detail-demo`：详情页示例，覆盖返回按钮 / 底部工具条 / 悬浮按钮 / TabBar 联动 / 路由参数

## 剔除的部分

以下内容与业务强耦合，从模板中完全移除：

### 页面（原 `src/pages/`）

- `login` 登录页（业务鉴权协议、协议弹窗）
- `home` 商城首页（原实现耦合了会员/积分/优惠券/轮播/推荐商品）
- `personal` / `personal-write` 个人中心相关
- `redirect` 场景值分发页

### 分包（原 `src/packageA/`, `src/packageC/`）

- 全部业务分包页面（商品详情 / 商品列表 / 拼团 / 优惠券中心 / 会员协议 / 文章详情 / 品牌 / 活动 / 购物袋 / 我的订单 / ...）共 40+ 页面全部移除

### utils

- `utils/model/*`：90+ 业务模型定义（MemberInfo / OrderInfo / GoodsInfo / Coupon / Points / Article / Brand / ...）全部移除
- `utils/platform/common.ts` 中的业务方法：`getMemberInfo` / `receiveMemberCoupon` / `receiveMemberCouponPhysical` / `execPointsRules` / `scanQRCodePromotionRegistration` / `scanQRCodeArticleInfo` / `HTMLTransformElement` / `liveBroadcast` / `UploadOSS` / storage 常量集
- `utils/platform/wechat.ts` 中的业务方法：硬编码的 `wechatAppid` / `checkLogin` / `payTransactions` / `getLocation` / `getSystemInfo`

### 组件

- `buttonList`：业务按钮组
- `details`：详情页专用容器
- `groupDetailList`：拼团专用组件
- `threeDimensionImagePlayer`：3D 图片播放器
- `forms`：业务表单集合

### 资源

- 全部 png / jpg（logo / 品牌图 / 登录背景 / 引导图等）
- 原 `iconfont.scss` 内嵌的 woff2 字体（体积超大，业务图标居多）
- `project.private.config.json`（本地开发者工具私有配置）
- `.env.local`（含真实后端地址与密钥）

## 关键代码改动

### 1. 请求层解耦鉴权

**原**（业务耦合）：
```ts
const memberInfo = await Taro.getStorageSync<Model.MemberInfo>(Platform.Common.storageMemberInfo);
headers[userKey] = memberInfo ? memberInfo._id : '';
```

**现**（钩子注入）：
```ts
if (beforeRequestHook) {
  headers = (await beforeRequestHook(headers)) || headers;
}
```

业务侧启动时：
```ts
API.setBeforeRequest((headers) => {
  headers['userKey'] = Taro.getStorageSync('userKey') || '';
  return headers;
});
```

### 2. server / apiKey 从环境变量注入

**原**：写死在 `requestAPI.ts` 顶部。
**现**：从 `src/config/env.ts` 读取，支持 `.env.local` 覆盖：
```ts
server: process.env.TARO_APP_SERVER || 'http://localhost:5050',
apiKey: process.env.TARO_APP_API_KEY || '',
```

### 3. PageContainer 移除副作用

`useDidShow` 中删除了 5 个业务副作用调用，只保留自定义 TabBar 的 `setCurrentActive` 联动。

### 4. c-loading 去图片依赖

**原**：依赖 `logo_simple.png` 作为旋转对象。
**现**：改为纯 CSS 边框旋转，无任何图片依赖。

## 已知遗留

- `custom-tab-bar` 使用 `c-icon-info` / `c-icon-selected` 作为图标占位，视觉上不区分选中态，请业务方替换真实图标。
- `types/global.d.ts` 的 `TARO_APP_*` 声明为可选（`?`），若强制要求请改成必填。
- `Platform.Common.ProviderProps` 用 `[key: string]: any` 保底，方便业务扩展；接入时建议改写为具名字段以获得类型保护。
