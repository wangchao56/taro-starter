import React, { useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import * as Platform from '../../utils/platform';
import * as Components from '../../components';
import type CustomTabBar from '../../custom-tab-bar';
import './index.scss';

/**
 * 底部悬浮按钮的单项配置
 */
interface FixedButtonItemProps {
  /** 图标 className（配合 iconfont 使用） */
  icon: string;
  /** 按钮文案 */
  text: string;
  /** 是否可见 */
  visible: boolean;
  /** 点击回调（与 openType 二选一） */
  onClick?: () => void;
  /** 小程序原生 open-type（客服/分享/授权 等） */
  openType?:
    | 'contact'
    | 'share'
    | 'getPhoneNumber'
    | 'launchApp'
    | 'openSetting'
    | 'feedback'
    | 'getRealnameAuthInfo';
}

/**
 * PageContainer 组件属性
 * 所有页面级布局都可以基于本组件搭建，
 * 由 PageHeader + Body + TabbarTools + FloatLayout 组合而成。
 */
interface PageContainerProps {
  /** 若使用自定义 TabBar，传入当前 active 下标；不传则不占位 */
  tabbarActive?: number;
  /** 是否显示 loading */
  loading?: boolean;
  /** 顶部导航栏内容 */
  headerContent?: React.ReactNode;
  /** 顶部导航栏是否显示底部分割线 */
  headerBorder?: boolean;
  /** 顶部导航栏标题栏高度（PX），默认 44 */
  headerHeight?: number;
  /** 顶部导航栏背景色 */
  headerColor?: string;
  /** 是否显示返回按钮 */
  headerBackButton?: boolean;
  /** 返回按钮跳转目标（详见 PageHeader.backRedirectTo） */
  headerBackRedirectTo?: string;
  /** 返回按钮回调 */
  onBack?: () => void;
  /** 顶部标题内容点击回调 */
  headerOnClick?: () => void;
  /** Body 顶部 toolbar 区（如筛选栏） */
  toolBarContent?: React.ReactNode;
  /** toolbar 区高度（PX） */
  toolBarHeight?: number;
  /** Body 样式覆盖 */
  style?: React.CSSProperties;
  /** Body 高度就绪回调 */
  onBody?: (height: number) => void;
  /** Body 背景色 */
  bodyBackgroundColor?: string;
  /** 是否显示 tabbarTools */
  tabbarToolsVisible?: boolean;
  /** tabbarTools 内容 */
  tabbarTools?: React.ReactNode;
  /** tabbarTools 高度（PX） */
  tabbarToolsHeight?: number;
  /** 底部悬浮按钮列表 */
  fixedButton?: FixedButtonItemProps[];
  /** 弹层是否打开 */
  floatLayoutVisible?: boolean;
  /** 弹层标题 */
  floatLayoutTitle?: string;
  /** 弹层内容 */
  floatLayoutContent?: React.ReactNode;
  /** 弹层关闭回调 */
  onFloatLayoutClose?: () => void;
  /** 是否绘制底部安全区 */
  safeAreaBottom?: boolean;
  /** 底部安全区背景色 */
  safeAreaBottomColor?: string;
  /** 子节点 */
  children?: React.ReactNode;
}

/** 悬浮按钮单项渲染 */
const FixedButtonItem: React.FC<FixedButtonItemProps> = (props) => (
  <>
    {props.visible &&
      (props.openType ? (
        <AtButton
          className='pageContainer-fixed-button-item'
          openType={props.openType}
        >
          <TC.Text
            className={`pageContainer-fixed-button-item-icon ${props.icon}`}
          />
          <TC.Text className='pageContainer-fixed-button-item-text'>
            {props.text}
          </TC.Text>
        </AtButton>
      ) : (
        <TC.View
          className='pageContainer-fixed-button-item'
          onClick={() => props.onClick && props.onClick()}
        >
          <TC.Text
            className={`pageContainer-fixed-button-item-icon ${props.icon}`}
          />
          <TC.Text className='pageContainer-fixed-button-item-text'>
            {props.text}
          </TC.Text>
        </TC.View>
      ))}
  </>
);

/**
 * 页面根容器
 * ------------------------------------------------
 * 提供开箱即用的：
 *  - 自定义顶部导航
 *  - 可滚动 body 区域（高度自动扣除导航/tabbar/安全区）
 *  - 顶部工具条 / 底部工具条
 *  - 底部悬浮按钮
 *  - AtFloatLayout 弹层
 *  - 自定义 TabBar 联动（通过 `tabbarActive`）
 */
const Index: React.FC<PageContainerProps> = (props) => {
  const systemInfo = Platform.Common.getGlobalParam<any>('systemInfo') || {};
  const titleBarHeight = props.headerContent
    ? props.headerHeight
      ? props.headerHeight
      : 44
    : 0;
  const tabbarHeight = props.tabbarActive !== undefined ? 50 : 0;
  const tabbarToolsHeight = props.tabbarTools
    ? Number(props.tabbarToolsHeight)
    : 0;

  let safeAreaBottomHeight = 0;
  if (props.safeAreaBottom) {
    try {
      const windowInfo = Taro.getWindowInfo();
      safeAreaBottomHeight =
        (windowInfo.windowHeight || 0) - Number(windowInfo.safeArea?.bottom || 0);
      if (safeAreaBottomHeight < 0) safeAreaBottomHeight = 0;
    } catch (e) { /* H5 环境静默 */ }
  }
  const toolBarHeight = props.toolBarContent ? Number(props.toolBarHeight) : 0;

  const bodyHeight =
    (systemInfo.windowHeight || 0) -
    Number(systemInfo.statusBarHeight || 0) -
    titleBarHeight -
    tabbarHeight -
    tabbarToolsHeight -
    safeAreaBottomHeight -
    toolBarHeight;

  Taro.useDidShow(() => {
    // H5 环境下 getTabBar 不存在；自定义 TabBar 只在小程序端生效
    if (props.tabbarActive !== undefined && typeof Taro.getTabBar === 'function') {
      const pageCtx = Taro.getCurrentInstance().page;
      const tabbar = Taro.getTabBar<CustomTabBar>(pageCtx);
      tabbar?.setCurrentActive(props.tabbarActive);
    }
  });

  useEffect(() => {
    props.onBody && props.onBody(bodyHeight);
  }, []);

  return (
    <TC.View className='pageContainer'>
      <TC.View
        className='c-loading pageContainer-loading'
        style={{ display: props.loading ? 'block' : 'none' }}
      />
      <Components.PageHeader
        titleBarHeight={titleBarHeight}
        backButton={props.headerBackButton ? props.headerBackButton : false}
        backRedirectTo={props.headerBackRedirectTo}
        onBack={() => props.onBack && props.onBack()}
        border={props.headerBorder}
        color={props.headerColor}
        onClick={() => props.headerOnClick && props.headerOnClick()}
      >
        {props.headerContent}
      </Components.PageHeader>
      <TC.View
        className='pageContainer-body'
        style={{
          maxHeight: bodyHeight + toolBarHeight,
          backgroundColor: props.bodyBackgroundColor,
          ...props.style,
        }}
      >
        {props.toolBarContent && (
          <TC.View className='pageContainer-toolbar'>
            {props.toolBarContent}
          </TC.View>
        )}
        {props.children}
        {props.tabbarToolsVisible && props.tabbarToolsHeight && (
          <Components.TabbarTools height={props.tabbarToolsHeight}>
            {props.tabbarTools}
          </Components.TabbarTools>
        )}
        {props.fixedButton && (
          <TC.View
            className='pageContainer-fixed-button'
            style={{
              display:
                props.fixedButton.filter((item) => item.visible).length > 0
                  ? 'block'
                  : 'none',
            }}
          >
            {props.fixedButton.map((item, index) => (
              <FixedButtonItem
                key={index}
                icon={item.icon}
                text={item.text}
                visible={item.visible}
                onClick={() => item.onClick && item.onClick()}
                openType={item.openType}
              />
            ))}
          </TC.View>
        )}
      </TC.View>
      {props.safeAreaBottom &&
        props.tabbarToolsVisible &&
        safeAreaBottomHeight > 0 && (
          <TC.View
            style={{
              width: '100%',
              height: safeAreaBottomHeight,
              backgroundColor: props.safeAreaBottomColor
                ? props.safeAreaBottomColor
                : 'transparent',
            }}
          />
        )}
      {props.floatLayoutContent && (
        <AtFloatLayout
          isOpened={props.floatLayoutVisible ? props.floatLayoutVisible : false}
          scrollY={false}
          scrollX={false}
          title={props.floatLayoutTitle}
          onClose={() => props.onFloatLayoutClose && props.onFloatLayoutClose()}
        >
          {props.floatLayoutContent}
        </AtFloatLayout>
      )}
    </TC.View>
  );
};

export default Index;
