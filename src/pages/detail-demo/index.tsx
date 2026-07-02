import React from 'react';
import Taro from '@tarojs/taro';
import * as TC from '@tarojs/components';
import * as Components from '../../components';
import './index.scss';

/**
 * 详情示例页
 * ------------------------------------------------
 * - 演示如何从路由参数取 `_id` / `title`
 * - 演示 PageContainer 的 `tabbarTools` + 悬浮按钮
 */
const Index: React.FC = () => {
  const router = Taro.getCurrentInstance().router;
  const _id = router?.params?._id ?? '';
  const title = router?.params?.title
    ? decodeURIComponent(router.params.title)
    : '详情';

  return (
    <Components.PageContainer
      tabbarActive={1}
      headerContent={<TC.View>{title}</TC.View>}
      headerBackButton
      headerBorder
      tabbarToolsVisible
      tabbarToolsHeight={60}
      tabbarTools={
        <TC.View className='detail-toolbar'>
          <TC.View className='detail-toolbar-btn' onClick={() => Taro.navigateBack()}>
            返回
          </TC.View>
        </TC.View>
      }
      fixedButton={[
        {
          icon: 'c-iconfont c-icon-info',
          text: '提示',
          visible: true,
          onClick: () =>
            Taro.showToast({ title: `当前 id: ${_id || '未传'}`, icon: 'none' }),
        },
      ]}
    >
      <TC.View className='detail'>
        <TC.View className='detail-title'>{title}</TC.View>
        <TC.View className='detail-meta'>路由参数 _id: {_id || '（无）'}</TC.View>
        <TC.View className='detail-body'>
          此页面演示了：
          {'\n'}- PageContainer 顶部导航 + 返回按钮
          {'\n'}- 底部工具条 tabbarTools
          {'\n'}- 悬浮按钮 fixedButton
          {'\n'}- 自定义 TabBar 联动（tabbarActive）
          {'\n\n'}
          请业务方按需替换/删除示例内容。
        </TC.View>
      </TC.View>
    </Components.PageContainer>
  );
};

export default Index;
