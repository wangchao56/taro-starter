import React, { useEffect, useImperativeHandle, useState } from 'react';
import * as TC from '@tarojs/components';
import { BaseEventOrigFunction } from '@tarojs/components';
import { ScrollViewProps } from '@tarojs/components/types/ScrollView';
import * as API from '../../utils/request/requestAPI';
import ListLayout, { ListLayoutItemProps } from './listLayout';
import './index.scss';

/**
 * 外部通过 `actionRef` 触发列表操作（如刷新）
 */
export interface ListActionRef {
  /** 重新加载首屏数据 */
  reload: () => void;
}

/**
 * List 组件属性
 */
interface ListProps<T> {
  /** 外部操作句柄 */
  actionRef?: React.Ref<ListActionRef>;
  className?: string;
  /**
   * 后端模块名。设置后组件会自动通过 request 层的
   * `Count` / `Limit` 拉取分页数据；若同时传入 `dataSource`，则跳过自动拉取。
   */
  moduleName?: string;
  /** 传入静态数据源（外部完全接管数据获取） */
  dataSource?: T[];
  /** 需要显示的字段集合 */
  dataShowFields?: string[];
  /** 每页大小 */
  dataCount?: number;
  /** 查询参数 */
  dataQueryParam?: API.queryParam;
  /** 排序参数 */
  dataSortParams?: API.SortParam[];
  /**
   * 生成默认列表项 title 的字段名集合，值会被 `' '` 拼接
   * 例如 `['firstName', 'lastName']` → `'John Doe'`
   */
  titleFieldName?: string[];
  /** 滚动区高度（PX） */
  height: number;
  /** 描述字段名集合，规则同 titleFieldName */
  descriptionFieldName?: string[];
  /** 列表顶部内容（如筛选器） */
  headerContent?: React.ReactNode;
  /** 每一项的左侧图标 className */
  leftIcon?: string;
  /** 每一项的右侧图标 className */
  rightIcon?: string;
  /** 业务标签（供业务方消费） */
  tag?: string;
  /** 是否触发一次「回到顶部」 */
  goTop?: boolean;
  /** 滚动到顶部时触发 */
  onGoTop?: () => void;
  /** 滚动事件 */
  onScroll?: BaseEventOrigFunction<ScrollViewProps.onScrollDetail>;
  /** 每一项点击 */
  onItemClick?: (item: T) => void;
  /** 自定义项渲染外层 className */
  onItemRenderClassName?: string;
  /** 布局：单列 / 双列 */
  layout?: 'single' | 'double';
  /** 自定义每一项的渲染 */
  onItemRender?: (
    record: ListLayoutItemProps<T>,
    index: number
  ) => React.ReactNode;
  /** 下拉刷新回调（先于内置的 reload） */
  onRefresh?: () => void;
  /** 数据源变化时的回调 */
  onDataSource?: (dataSource: T[]) => void;
}

/**
 * 通用分页列表
 * ------------------------------------------------
 * 两种模式：
 *  1. 传 `moduleName` + 一组查询参数：组件通过 `Count` + `Limit` 自动分页
 *  2. 传 `dataSource`：组件仅负责渲染，不发起任何请求
 */
export function Index<T>(props: ListProps<T>) {
  const [moreLoading, setMoreLoading] = useState<boolean>(false);
  const [dataCount, setDataCount] = useState<number>(0);
  const [dataSource, setDataSource] = useState<T[]>();
  const [dataIndex, setDataIndex] = useState<number>(0);
  const [refresherTriggered, setRefresherTriggered] = useState<boolean>(false);

  const limitDataSource = async (index: number) => {
    if (moreLoading) return;
    if (!props.moduleName) return;
    setMoreLoading(true);
    if (
      props.dataQueryParam &&
      props.dataShowFields &&
      props.dataCount &&
      props.dataSortParams
    ) {
      const count = await API.Count<number>(
        props.moduleName,
        props.dataQueryParam
      );
      setDataCount(count?.data ?? 0);
      const response = await API.Limit<T[]>(props.moduleName, {
        showFields: props.dataShowFields,
        index: index,
        count: props.dataCount,
        queryParam: props.dataQueryParam,
        sortParams: props.dataSortParams,
      });
      const data = response?.data ?? [];
      if (index > 0) {
        const temp = (dataSource ?? []).concat(data);
        setDataSource(temp);
        setDataIndex(index + data.length);
        props.onDataSource && props.onDataSource(temp);
        setMoreLoading(false);
        return;
      }
      setDataSource(data);
      setDataIndex(data.length);
      props.onDataSource && props.onDataSource(data);
    }
    setMoreLoading(false);
  };

  if (props.actionRef) {
    useImperativeHandle(props.actionRef, () => ({
      reload: () => limitDataSource(0),
    }));
  }

  useEffect(() => {
    if (!props.dataSource && !dataSource) {
      limitDataSource(0);
    }
  }, []);

  return (
    <TC.ScrollView
      className='itemlist'
      scrollWithAnimation={true}
      scrollTop={props.goTop ? 0 : undefined}
      style={{ height: props.height }}
      scrollY={true}
      refresherEnabled={props.dataSource ? false : true}
      refresherTriggered={refresherTriggered}
      onRefresherRefresh={async () => {
        setRefresherTriggered(true);
        props.onRefresh && props.onRefresh();
        await limitDataSource(0);
        setRefresherTriggered(false);
        props.onDataSource && dataSource && props.onDataSource(dataSource);
      }}
      lowerThreshold={55}
      onScrollToUpper={() => props.onGoTop && props.onGoTop()}
      onScrollToLower={async () => {
        if (props.dataSource) return;
        if (dataSource && dataSource.length < dataCount) {
          await limitDataSource(dataIndex);
          props.onDataSource && dataSource && props.onDataSource(dataSource);
        }
      }}
      onScroll={(e) => props.onScroll && props.onScroll(e)}
    >
      {props.headerContent}
      <TC.View className='itemlist-layout'>
        {(props.dataSource || dataSource) && (
          <ListLayout<T>
            className={props.className}
            dataIndex={dataIndex}
            style={{ marginBottom: 22 }}
            items={(props.dataSource ? props.dataSource : dataSource ?? []).map(
              (item) => {
                return {
                  data: item,
                  leftIcon: props.leftIcon,
                  rightIcon: props.rightIcon,
                  title: props.titleFieldName
                    ? props.titleFieldName.map((field) => item[field]).join(' ')
                    : undefined,
                  description: props.descriptionFieldName
                    ? props.descriptionFieldName
                        .map((field) => item[field])
                        .join(' ')
                    : undefined,
                  onClick: () => props.onItemClick && props.onItemClick(item),
                } as ListLayoutItemProps<T>;
              }
            )}
            layout={props.layout}
            onItemRenderClassName={props.onItemRenderClassName}
            onItemRender={(record, index) =>
              props.onItemRender && props.onItemRender(record, index)
            }
          />
        )}
        <TC.View className='itemlist-loadmore'>
          {moreLoading && (
            <>
              <TC.View className='c-loading itemlist-loadmore-icon' />
              <TC.View>努力加载中...</TC.View>
            </>
          )}
        </TC.View>
        {dataSource && dataSource.length === dataCount && dataCount > 0 && (
          <TC.View className='itemlist-nomore'>已经到底了哦</TC.View>
        )}
      </TC.View>
    </TC.ScrollView>
  );
}

export default Index;
