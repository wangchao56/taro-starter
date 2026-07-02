import React, { useState } from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import * as Components from '../../components';
import './index.scss';

/**
 * 演示用的静态数据类型
 */
interface DemoItem {
  _id: string;
  title: string;
  description: string;
}

/**
 * 静态示例数据
 * 实际业务中通常改为传入 `moduleName` + `dataQueryParam`，
 * 由 <List /> 自动分页拉取；这里为了保证模板零后端依赖开箱即跑，
 * 用 `dataSource` 直接喂静态数据。
 */
const mockData: DemoItem[] = Array.from({ length: 12 }).map((_, i) => ({
  _id: String(i + 1),
  title: `示例项 #${i + 1}`,
  description: '这是列表项的描述文案，可自行替换。',
}));

const Index: React.FC = () => {
  const [bodyHeight, setBodyHeight] = useState<number>(0);
  return (
    <Components.PageContainer
      headerContent={<TC.View>列表示例</TC.View>}
      headerBackButton
      headerBorder
      onBody={(h) => setBodyHeight(h)}
    >
      <Components.List<DemoItem>
        layout='single'
        height={bodyHeight}
        dataSource={mockData}
        titleFieldName={['title']}
        descriptionFieldName={['description']}
        rightIcon='c-iconfont c-icon-right'
        onItemClick={(item) =>
          Taro.navigateTo({
            url: `/pages/detail-demo/index?_id=${item._id}&title=${encodeURIComponent(item.title)}`,
          })
        }
      />
    </Components.PageContainer>
  );
};

export default Index;
