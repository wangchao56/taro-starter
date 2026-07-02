import React from 'react';
import * as TC from '@tarojs/components';
import './index.scss';

/**
 * 列表项的通用数据结构
 * @typeParam T 业务数据类型
 */
export interface ListLayoutItemProps<T> {
  /** 原始业务数据（供自定义渲染取值） */
  data?: T;
  /** 左侧图标 className（配合 iconfont 使用） */
  leftIcon?: string;
  leftIconStyle?: React.CSSProperties;
  /** 右侧图标 className */
  rightIcon?: string;
  rightIconStyle?: React.CSSProperties;
  /** 标题 */
  title?: React.ReactNode;
  titleStyle?: React.CSSProperties;
  /** 描述 */
  description?: JSX.Element;
  descriptionStyle?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
}

export interface ListLayoutActionRef {
  onResultHeight: () => void;
}

/**
 * ListLayout 组件属性
 */
interface ListLayoutProps<T> {
  className?: string;
  /** `single` 一列 / `double` 两列 */
  layout?: 'single' | 'double';
  /** 数据项集合 */
  items?: ListLayoutItemProps<T>[];
  /** 当前渲染的偏移量（供业务自渲染时判断分页） */
  dataIndex?: number;
  style?: React.CSSProperties;
  /** 传入自定义渲染时，附加到外层容器的 className */
  onItemRenderClassName?: string;
  /** 每一项的自定义渲染函数；不传则使用内置 Item */
  onItemRender?: (
    record: ListLayoutItemProps<T>,
    index: number
  ) => React.ReactNode;
  onReady?: (height: number) => void;
}

/**
 * 默认的单项渲染：左图标 + 标题 + 描述 + 右图标
 */
export function Item<T>(props: ListLayoutItemProps<T>) {
  return (
    <TC.View
      className={`list-container-itemDefault c-border-bottom ${props.className || ''}`}
      onClick={() => props.onClick && props.onClick()}
    >
      {props.leftIcon && (
        <TC.View
          className={`list-container-item-lefticon ${props.leftIcon}`}
          style={props.leftIconStyle}
        />
      )}
      <TC.View className='list-container-item-button'>
        {props.title && (
          <TC.View className='list-container-item-title' style={props.titleStyle}>
            {props.title}
          </TC.View>
        )}
        {props.description && (
          <TC.View
            className='list-container-item-description'
            style={props.descriptionStyle}
          >
            {props.description}
          </TC.View>
        )}
      </TC.View>
      {props.rightIcon && (
        <TC.View
          className={`list-container-item-righticon ${props.rightIcon}`}
          style={props.rightIconStyle}
        />
      )}
    </TC.View>
  );
}

/**
 * 通用列表布局：支持单/双列排布，支持自定义每一项渲染
 */
export function Index<T>(props: ListLayoutProps<T>) {
  return (
    <TC.View
      className={`list-container${props.layout === 'single' ? ' single' : ' double'}${props.className ? ` ${props.className}` : ''}`}
      style={props.style}
    >
      {props.items?.map((item, index) =>
        props.onItemRender ? (
          <TC.View
            key={index}
            className={`list-container-itemCustom ${props.onItemRenderClassName || ''}`}
          >
            {props.onItemRender(item, index)}
          </TC.View>
        ) : (
          <Item
            key={index}
            leftIcon={item.leftIcon}
            rightIcon={item.rightIcon}
            title={item.title}
            description={item.description}
            onClick={() => item.onClick && item.onClick()}
          />
        )
      )}
    </TC.View>
  );
}

export default Index;
