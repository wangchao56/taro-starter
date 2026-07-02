import React from 'react';
import * as TC from '@tarojs/components';
import './index.scss';

/**
 * TabbarTools 组件属性
 */
interface TabbarToolsProps {
  /** 工具栏高度（PX） */
  height: number;
  /** 子节点 */
  children?: React.ReactNode;
}

/**
 * 底部工具条容器
 * ------------------------------------------------
 * 常用于 PageContainer 的 `tabbarTools` 位置，
 * 用于呈现一行操作按钮（如「加入购物车」/「立即购买」）。
 */
const Index: React.FC<TabbarToolsProps> = (props) => (
  <TC.View
    className='page-container-tabbar-tools'
    style={{ height: `${props.height}PX` }}
  >
    {props.children}
  </TC.View>
);

export default Index;
