# Taro Starter

面向 Taro 3.6.6 + React 18 + TypeScript 5 的多端小程序快速开发模板。
从一个真实电商小程序项目中抽离了通用能力，可直接用作新项目的起点。

## 特性

- **多端一份代码**：`weapp` / `swan` / `alipay` / `tt` / `qq` / `jd` / `h5`
- **通用 CRUD 请求层**：`Get` / `GetAll` / `Limit` / `Count` / `Insert` / `InsertMany` / `Update` / `Remove` / `GroupBy` / `Lock` / `UnLock`
- **鉴权可注入**：请求头通过 `setBeforeRequest` 钩子由业务侧写入，模板本身不硬编码 token 结构
- **自定义顶部导航 + 自定义 TabBar** 骨架
- **页面容器**：`PageContainer` 一站式处理导航栏 / body 高度自动扣除 / 底部悬浮按钮 / 弹层
- **通用列表**：`List` 支持自动分页拉取，也支持外部 `dataSource` 静态注入
- **示例页面**：首页 / 列表 / 详情，覆盖 90% 常见交互
- **环境变量注入**：`server` / `apiKey` 通过 `.env.development` / `.env.production` / `.env.local` 或 `process.env.TARO_APP_*` 注入
- **工程化**：内置 ESLint / Prettier / Stylelint / EditorConfig / TypeScript path alias `@/*`

## 目录结构

```
Taro_Starter/
├── config/                    # Taro 构建配置（dev / prod）
├── src/
│   ├── app.tsx                # 应用入口，注册 beforeRequest 钩子
│   ├── app.config.ts          # 页面 & 自定义 TabBar 声明
│   ├── app.scss               # 全局样式基座
│   ├── assets/
│   │   ├── iconfont.scss      # 通用图标（仅 8 个：左/右/关闭/加/减/搜索/勾选/信息）
│   │   └── styleConfig.scss   # SCSS 全局变量（主色、导航栏尺寸等）
│   ├── config/
│   │   └── env.ts             # 运行时环境常量（server / apiKey / storage key）
│   ├── components/
│   │   ├── index.tsx          # 桶导出
│   │   ├── pageContainer/     # 页面容器
│   │   ├── pageHeader/        # 自定义顶部导航
│   │   ├── tabbarTools/       # 底部工具条容器
│   │   └── list/              # 通用分页列表 + listLayout
│   ├── custom-tab-bar/        # 自定义 TabBar 骨架（2 个占位项）
│   ├── pages/
│   │   ├── home/              # 首页示例
│   │   ├── list-demo/         # 列表示例
│   │   └── detail-demo/       # 详情示例
│   └── utils/
│       ├── platform/          # 平台层：Common / Wechat / MD5
│       └── request/           # 请求层：requestAPI + types
├── types/global.d.ts          # 全局类型声明（env 变量等）
├── babel.config.js
├── tsconfig.json              # 含 @/* → src/* 路径映射
├── project.config.json        # 小程序开发者工具项目配置
├── .env.development           # 开发环境（dev:* 自动加载）
├── .env.production            # 生产环境（build:* 自动加载）
├── .env.example               # 环境变量示例
├── .eslintrc.js / .eslintignore
├── .prettierrc  / .prettierignore
├── .stylelintrc.js
├── .editorconfig
└── package.json
```

## 快速开始

### 1. 安装依赖

```bash
npm install
# 或者
yarn
```

### 2. 配置环境变量

模板已内置 `.env.development` 和 `.env.production`，分别在 `npm run dev:*` 与 `npm run build:*` 时自动加载。
如需覆盖，可复制 `.env.example` 为 `.env.local`（gitignore 内，仅本地生效）：

```env
TARO_APP_SERVER=https://your-api-host
TARO_APP_API_KEY=your-api-key
```

> 变量必须以 `TARO_APP_` 前缀开头，才会被 `config/index.js` 中的 `env` 声明注入到运行时。

### 3. 启动开发

```bash
# 微信小程序
npm run dev:weapp

# H5（浏览器访问 http://localhost:10086/）
npm run dev:h5
```

然后用微信开发者工具打开生成的 `dist/` 目录即可预览。

## 工程化脚本

```bash
npm run lint            # ESLint 检查 src/**/*.{ts,tsx}
npm run lint:fix        # ESLint 自动修复
npm run lint:style      # Stylelint 检查 src/**/*.scss
npm run lint:style:fix  # Stylelint 自动修复
npm run format          # Prettier 格式化 src 下全部代码 & 样式 & JSON
npm run typecheck       # tsc --noEmit 类型检查
```

配置文件：`.eslintrc.js` / `.prettierrc` / `.stylelintrc.js` / `.editorconfig`。

## 路径别名

`config/index.js` 中的 `alias['@']` + `tsconfig.json` 中的 `paths` 已经映射到 `src/`：

```ts
import Components from '@/components';
import env from '@/config/env';
import * as API from '@/utils/request/requestAPI';
```

## 请求层用法

```ts
import * as Taro from '@tarojs/taro';
import * as API from '@/utils/request/requestAPI';
import env from '@/config/env';

// 1. 在 App 启动时注入鉴权头（一次即可）
API.setBeforeRequest((headers) => {
  headers['userKey'] = Taro.getStorageSync(env.storage.userKey) || '';
  return headers;
});

// 2. 查询单条
const one = await API.Get<Product>('Product', {
  showFields: [],
  queryParam: {
    logicalType: '0=并且',
    subLogicals: [
      { logicalType: '0=并且', comparisons: [{ key: '_id', comparisonType: '0=等于', value: 'xxx' }] }
    ]
  }
});

// 3. 分页查询
const page = await API.Limit<Product[]>('Product', {
  showFields: [],
  index: 0,
  count: 20,
  queryParam: { logicalType: '0=并且', subLogicals: [{ logicalType: '0=并且', comparisons: [] }] },
  sortParams: [{ key: 'createTime', sortType: '1=降序' }]
});
```

查询 DSL 详见 `src/utils/request/types.ts`。

## 页面容器用法

```tsx
<Components.PageContainer
  tabbarActive={0}                          // 自定义 TabBar 下标
  headerContent={<View>页面标题</View>}
  headerBackButton
  headerBorder
  onBody={(h) => setBodyHeight(h)}          // 拿到内容区可用高度
  tabbarToolsVisible
  tabbarToolsHeight={60}
  tabbarTools={<View>底部工具条</View>}
  fixedButton={[
    { icon: 'c-iconfont c-icon-info', text: '提示', visible: true, onClick: ... }
  ]}
>
  {/* 页面正文 */}
</Components.PageContainer>
```

## 定制清单

模板刻意保持最小可用，接入业务时通常需要：

1. **图标**：`src/assets/iconfont.scss` 只留了通用类名，需要业务图标请到 [iconfont.cn](https://www.iconfont.cn/) 生成字体并追加 `@font-face` + 类名。
2. **TabBar**：`src/custom-tab-bar/index.tsx` 只留了 2 个占位项，替换为你的图标 / 页面路径。
3. **appid**：`project.config.json` 里的 `appid` 是占位值 `touristappid`，需要改成你的实际 appid。
4. **鉴权**：`API.setBeforeRequest` 中按业务需要注入 token / userKey / device id 等。
5. **主色**：`src/assets/styleConfig.scss` 中的 `$color-brand` / `$color-active` 改为品牌色。

## 版本说明

- Taro 3.6.6（稳定版，未升级到 3.7 / 4.x）
- 依赖清单见 `package.json`
- 抽离过程详见 `CHANGELOG-EXTRACT.md`
