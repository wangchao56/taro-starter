import React, { useState } from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import * as Components from '../../components';
import './index.scss';

/**
 * 示例数据类型
 */
interface DemoItem {
  _id: string;
  title: string;
  description: string;
  tag: string;
}

/**
 * 首页 —— 通用组件示例集合
 * ------------------------------------------------
 * 一个页面走完模板提供的全部通用组件：
 *  - PageContainer：顶部导航 / 底部工具条 / 悬浮按钮 / 弹层 / TabBar 联动
 *  - PageHeader：作为 PageContainer 的顶部
 *  - List / ListLayout：单列 & 双列渲染，静态 dataSource 也能跑
 *  - TabbarTools：底部工具条（PageContainer 会挂载）
 */
const Index: React.FC = () => {
  const [bodyHeight, setBodyHeight] = useState<number>(0);
  const [floatOpen, setFloatOpen] = useState<boolean>(false);
  const [tab, setTab] = useState<'single' | 'double'>('single');

  const singleData: DemoItem[] = Array.from({ length: 5 }).map((_, i) => ({
    _id: `s-${i + 1}`,
    title: `列表项 #${i + 1}`,
    description: '默认样式：左图标 + 标题 + 描述 + 右箭头',
    tag: ['新', '热', '推荐', '限时', '折扣'][i % 5],
  }));

  const doubleData: DemoItem[] = Array.from({ length: 6 }).map((_, i) => ({
    _id: `d-${i + 1}`,
    title: `卡片 #${i + 1}`,
    description: '双列 · 自定义渲染',
    tag: ['#111', '#e3471f', '#2b7', '#37c', '#a3a', '#c93'][i % 6],
  }));

  return (
    <Components.PageContainer
      tabbarActive={0}
      headerContent={<TC.View className='home-header-title'>Taro Starter</TC.View>}
      headerBorder
      onBody={(h) => setBodyHeight(h)}
      /* 底部工具条示例 */
      tabbarToolsVisible
      tabbarToolsHeight={60}
      tabbarTools={
        <TC.View className='home-toolbar'>
          <TC.View
            className='home-toolbar-btn'
            onClick={() => setFloatOpen(true)}
          >
            打开弹层
          </TC.View>
          <TC.View
            className='home-toolbar-btn primary'
            onClick={() => Taro.navigateTo({ url: '/pages/list-demo/index' })}
          >
            更多示例 →
          </TC.View>
        </TC.View>
      }
      /* 悬浮按钮示例 */
      fixedButton={[
        {
          icon: 'c-iconfont c-icon-info',
          text: '提示',
          visible: true,
          onClick: () =>
            Taro.showToast({ title: '这是悬浮按钮', icon: 'none' }),
        },
      ]}
      /* 弹层示例 */
      floatLayoutVisible={floatOpen}
      floatLayoutTitle='FloatLayout 弹层'
      onFloatLayoutClose={() => setFloatOpen(false)}
      floatLayoutContent={
        <TC.View className='home-float'>
          <TC.View className='home-float-desc'>
            PageContainer 内置 taro-ui 的 AtFloatLayout，
            通过 `floatLayoutVisible` + `floatLayoutContent` 就能弹出。
          </TC.View>
          <TC.View
            className='home-float-btn'
            onClick={() => setFloatOpen(false)}
          >
            知道了
          </TC.View>
        </TC.View>
      }
    >
      <TC.ScrollView
        className='home'
        scrollY
        style={{ height: bodyHeight }}
      >
        {/* Hero */}
        <TC.View className='home-hero'>
          <TC.View className='home-hero-badge'>
            Taro 3.6 · React 18 · TypeScript 5
          </TC.View>
          <TC.View className='home-hero-title'>通用组件一览</TC.View>
          <TC.View className='home-hero-subtitle'>
            本页由 PageContainer 承载，
            {'\n'}并集中展示 List / TabbarTools / FloatLayout / FixedButton
            的最小用法。
          </TC.View>
        </TC.View>

        {/* Section: 请求层 & 平台层 */}
        <TC.View className='home-section'>
          <TC.View className='home-section-title'>1. 请求层用法</TC.View>
          <TC.View className='home-code'>
{`import * as API from '@/utils/request/requestAPI';

// 注入鉴权头（App 启动时调用一次即可）
API.setBeforeRequest((headers) => {
  headers['userKey'] = Taro.getStorageSync('userKey');
  return headers;
});

// 分页查询
const page = await API.Limit<Product[]>('Product', {
  showFields: [],
  index: 0, count: 20,
  queryParam: { logicalType: '0=并且', subLogicals: [] },
  sortParams: [{ key: 'createTime', sortType: '1=降序' }]
});`}
          </TC.View>
        </TC.View>

        {/* Section: List 单列 */}
        <TC.View className='home-section'>
          <TC.View className='home-section-title'>
            2. List 组件 —— 单列
          </TC.View>
          <TC.View className='home-section-desc'>
            静态 dataSource 直接喂给 List，无需后端也能跑。
          </TC.View>
          <TC.View className='home-tabs'>
            <TC.View
              className={`home-tab ${tab === 'single' ? 'active' : ''}`}
              onClick={() => setTab('single')}
            >
              单列
            </TC.View>
            <TC.View
              className={`home-tab ${tab === 'double' ? 'active' : ''}`}
              onClick={() => setTab('double')}
            >
              双列（自定义渲染）
            </TC.View>
          </TC.View>

          {tab === 'single' && (
            <Components.List<DemoItem>
              layout='single'
              height={520}
              dataSource={singleData}
              titleFieldName={['title']}
              descriptionFieldName={['description']}
              leftIcon='c-iconfont c-icon-selected'
              rightIcon='c-iconfont c-icon-right'
              onItemClick={(item) =>
                Taro.showToast({
                  title: `点击了 ${item.title}`,
                  icon: 'none',
                })
              }
            />
          )}

          {tab === 'double' && (
            <Components.List<DemoItem>
              layout='double'
              height={520}
              dataSource={doubleData}
              onItemRender={(record) => (
                <TC.View
                  className='home-card'
                  onClick={() =>
                    Taro.showToast({
                      title: record.data?.title || '',
                      icon: 'none',
                    })
                  }
                >
                  <TC.View
                    className='home-card-cover'
                    style={{ backgroundColor: record.data?.tag }}
                  />
                  <TC.View className='home-card-title'>
                    {record.data?.title}
                  </TC.View>
                  <TC.View className='home-card-desc'>
                    {record.data?.description}
                  </TC.View>
                </TC.View>
              )}
            />
          )}
        </TC.View>

        {/* Section: 组件清单 */}
        <TC.View className='home-section'>
          <TC.View className='home-section-title'>3. 页面级能力</TC.View>
          <TC.View className='home-feature-list'>
            <TC.View className='home-feature-row c-border-bottom'>
              <TC.View className='home-feature-key'>顶部导航</TC.View>
              <TC.View className='home-feature-val'>
                headerContent + headerBackButton + headerBorder
              </TC.View>
            </TC.View>
            <TC.View className='home-feature-row c-border-bottom'>
              <TC.View className='home-feature-key'>底部工具条</TC.View>
              <TC.View className='home-feature-val'>
                tabbarToolsVisible + tabbarTools（本页已启用 ↓）
              </TC.View>
            </TC.View>
            <TC.View className='home-feature-row c-border-bottom'>
              <TC.View className='home-feature-key'>悬浮按钮</TC.View>
              <TC.View className='home-feature-val'>
                fixedButton（本页已启用 →）
              </TC.View>
            </TC.View>
            <TC.View className='home-feature-row c-border-bottom'>
              <TC.View className='home-feature-key'>弹层</TC.View>
              <TC.View className='home-feature-val'>
                floatLayoutVisible + floatLayoutContent
              </TC.View>
            </TC.View>
            <TC.View className='home-feature-row'>
              <TC.View className='home-feature-key'>TabBar 联动</TC.View>
              <TC.View className='home-feature-val'>
                tabbarActive={'{0}'} —— 与自定义 TabBar 联动
              </TC.View>
            </TC.View>
          </TC.View>
        </TC.View>

        {/* Section: 三步接入 */}
        <TC.View className='home-section'>
          <TC.View className='home-section-title'>4. 三步接入</TC.View>
          <TC.View className='home-steps'>
            <TC.View className='home-step'>
              <TC.View className='home-step-index'>1</TC.View>
              <TC.View className='home-step-body'>
                <TC.View className='home-step-title'>配置环境变量</TC.View>
                <TC.View className='home-step-desc'>
                  复制 .env.example 为 .env.local，填入 TARO_APP_SERVER。
                </TC.View>
              </TC.View>
            </TC.View>
            <TC.View className='home-step'>
              <TC.View className='home-step-index'>2</TC.View>
              <TC.View className='home-step-body'>
                <TC.View className='home-step-title'>注入鉴权</TC.View>
                <TC.View className='home-step-desc'>
                  app.tsx 里 API.setBeforeRequest 写入 token / userKey。
                </TC.View>
              </TC.View>
            </TC.View>
            <TC.View className='home-step'>
              <TC.View className='home-step-index'>3</TC.View>
              <TC.View className='home-step-body'>
                <TC.View className='home-step-title'>开始写业务</TC.View>
                <TC.View className='home-step-desc'>
                  用 PageContainer + List 组合业务页。
                </TC.View>
              </TC.View>
            </TC.View>
          </TC.View>
        </TC.View>

        <TC.View className='home-footer'>Taro Starter · MIT License</TC.View>
      </TC.ScrollView>
    </Components.PageContainer>
  );
};

export default Index;
