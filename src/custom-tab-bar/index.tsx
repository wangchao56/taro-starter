import React from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import './index.scss';

/**
 * TabBar 单项配置
 */
interface TabBarItem {
  /** 唯一 key */
  key: string;
  /** 默认图标 className */
  icon: string;
  /** 选中图标 className */
  activeIcon: string;
  /** 显示文案 */
  title: string;
  /** 目标页面路径（需在 app.config.ts tabBar.list 中） */
  url?: string;
}

interface TabbarItemsProps {
  currentActive: number;
  items: TabBarItem[];
}

/** 单行 TabBar 项渲染 */
const TabbarItems: React.FC<TabbarItemsProps> = (props) => (
  <>
    {props.items.map((item, index) => {
      const current = props.currentActive === index;
      return (
        <TC.View
          key={item.key}
          className={`tabbar_item${current ? ' tabbar_item_active' : ''}`}
          onClick={() => {
            if (item.url) Taro.switchTab({ url: item.url });
          }}
        >
          <TC.View className={`icon ${current ? item.activeIcon : item.icon}`} />
          <TC.Text className='tabbar_item_title'>{item.title}</TC.Text>
        </TC.View>
      );
    })}
  </>
);

/**
 * 自定义 TabBar（骨架版）
 * ------------------------------------------------
 * - 必须是 class 组件，Taro 的 `getTabBar` 依赖此形态
 * - 默认给出「主页 / 我的」两个占位项，请业务方自行替换 icon / title / url
 * - icon 使用 `c-iconfont` + 自定义图标 className，请在 iconfont.scss 里补充定义
 */
export default class Index extends React.Component {
  static options = { addGlobalClass: true };

  state = {
    safeAreaBottomHeight:
      Taro.getWindowInfo().windowHeight -
      Number(Taro.getWindowInfo().safeArea?.bottom || 0),
    currentActive: 0,
    items: [
      {
        key: 'home',
        icon: 'c-iconfont c-icon-info',
        activeIcon: 'c-iconfont c-icon-info',
        title: '主页',
        url: '/pages/home/index',
      },
      {
        key: 'my',
        icon: 'c-iconfont c-icon-selected',
        activeIcon: 'c-iconfont c-icon-selected',
        title: '我的',
        url: '/pages/detail-demo/index',
      },
    ] as TabBarItem[],
  };

  /**
   * 由 PageContainer.tabbarActive 联动调用
   * @param active 当前选中项下标
   */
  setCurrentActive(active: number) {
    this.setState({ currentActive: active });
  }

  render() {
    const paddingBottom =
      this.state.safeAreaBottomHeight > 0 ? this.state.safeAreaBottomHeight : 0;
    return (
      <TC.View id='tabbar' className='tabbar' style={{ paddingBottom }}>
        <TabbarItems
          currentActive={this.state.currentActive}
          items={this.state.items}
        />
      </TC.View>
    );
  }
}
