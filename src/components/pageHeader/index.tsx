import React from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import * as Platform from '../../utils/platform';
import './index.scss';

/**
 * PageHeader 组件属性
 */
interface PageHeaderProps {
  /** 标题栏高度（PX），常见值 44 */
  titleBarHeight: number;
  /** 是否显示返回按钮 */
  backButton: boolean;
  /**
   * 点击返回按钮时的重定向路径。
   * - 传 `'exitMiniProgram'` 会直接退出小程序
   * - 传具体路径会 `Taro.redirectTo`
   * - 不传则优先 `navigateBack`，栈为空时 `reLaunch` 回首页
   */
  backRedirectTo?: string;
  /** 是否显示底部分割线 */
  border?: boolean;
  /** 背景色 */
  color?: string;
  /** 点击标题内容触发 */
  onClick?: () => void;
  /** 返回按钮点击回调（先于内置跳转） */
  onBack?: () => void;
  /** 标题内容（JSX） */
  children?: React.ReactNode;
}

/**
 * 自定义顶部导航栏
 * ------------------------------------------------
 * 依赖 `Platform.Wechat.appSystemInfo()` 提前写入的 systemInfo.statusBarHeight。
 * 使用前请确保 App 启动流程中已调用过它。
 */
const Index: React.FC<PageHeaderProps> = (props) => {
  const systemInfo = Platform.Common.getGlobalParam<any>('systemInfo') || {};
  return (
    <TC.View
      className={`header ${props.border ? 'c-border-bottom' : ''}`}
      style={{ backgroundColor: props.color }}
    >
      <TC.View
        className='status-bar'
        style={{ height: `${systemInfo.statusBarHeight || 0}PX` }}
      />
      {(props.backButton || props.children) && (
        <TC.View
          className='title-bar'
          style={{ height: `${props.titleBarHeight}PX` }}
        >
          {props.backButton && (
            <TC.View
              className='back c-iconfont c-icon-left'
              onClick={() => {
                props.onBack && props.onBack();
                if (props.backRedirectTo === 'exitMiniProgram') {
                  Taro.exitMiniProgram();
                  return;
                }
                if (props.backRedirectTo) {
                  Taro.redirectTo({ url: props.backRedirectTo });
                  return;
                }
                if (Taro.getCurrentPages().length > 1) {
                  Taro.navigateBack();
                  return;
                }
                Taro.reLaunch({ url: '/pages/home/index' });
              }}
            />
          )}
          {props.children && (
            <TC.View
              onClick={() => props.onClick && props.onClick()}
              className='content'
            >
              {props.children}
            </TC.View>
          )}
          {props.backButton && <TC.View className='space' />}
        </TC.View>
      )}
    </TC.View>
  );
};

export default Index;
