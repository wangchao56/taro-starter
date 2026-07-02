/**
 * App 全局配置
 * ------------------------------------------------
 * `tabBar.list` 的 `iconPath` / `selectedIconPath` 会被 Taro 构建器当作
 * 相对 `src/` 的文件路径去 require。因此这里必须使用真实的图标文件路径，
 * 不能用 data URI。
 *
 * H5 端可以直接使用内置的 4 张 SVG（体积极小）；小程序端一般只接受 PNG/JPG，
 * 请业务方在 `src/assets/tabbar/` 下放置同名 `.png` 后自行替换扩展名。
 */

export default defineAppConfig({
  tabBar: {
    custom: true,
    color: '#808080',
    selectedColor: '#e3471f',
    backgroundColor: '#ffffff',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '主页',
        iconPath: 'assets/tabbar/home.svg',
        selectedIconPath: 'assets/tabbar/home-active.svg'
      },
      {
        pagePath: 'pages/detail-demo/index',
        text: '我的',
        iconPath: 'assets/tabbar/user.svg',
        selectedIconPath: 'assets/tabbar/user-active.svg'
      }
    ]
  },
  pages: [
    'pages/home/index',
    'pages/list-demo/index',
    'pages/detail-demo/index'
  ],
  subPackages: [],
  window: {
    backgroundColor: '#ffffff',
    backgroundColorBottom: '#ffffff',
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTextStyle: 'black',
    navigationStyle: 'custom'
  },
  lazyCodeLoading: 'requiredComponents'
})
