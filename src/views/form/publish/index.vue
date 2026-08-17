<template>
  <div class="setting-container">
    <el-tabs v-model="activeName" class="setting-tabs" tab-position="left">
      <el-tab-pane label="公开发布" name="publicPublish">
        <span slot="label">
          <i class="el-icon-view mr5" />
          公开发布</span
        >
        <public-publish />
      </el-tab-pane>
      <el-tab-pane label="公开查询" name="publicQuery">
        <span slot="label">
          <i class="el-icon-search mr5" />
          公开查询</span
        >
        <public-query />
      </el-tab-pane>
      <el-tab-pane label="指定填写" name="targetedPublish">
        <span slot="label">
          <i class="el-icon-thumb mr5" />
          指定填写</span
        >
        <targeted-publish />
      </el-tab-pane>
      <el-tab-pane label="协同管理" name="authGroup">
        <span slot="label">
          <i class="el-icon-connection mr5" />
          协同管理</span
        >
        <auth-group />
      </el-tab-pane>
      <el-tab-pane label="数据推送" name="dataPush">
        <span slot="label">
          <i class="el-icon-position mr5" />
          数据推送</span
        >
        <data-push />
      </el-tab-pane>
      <el-tab-pane label="数据助手" name="dataHelper">
        <span slot="label">
          <i class="el-icon-magic-stick mr5" />
          数据助手</span
        >
        <data-helper />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import publicPublish from './public'
import PublicQuery from './PublicQuery'
import AuthGroup from './AuthGroup.vue'
import TargetedPublish from './TargetedPublish.vue'
import DataPush from './DataPush.vue'
import DataHelper from './DataHelper/index.vue'

export default {
  name: 'PublishTabs',
  components: {
    AuthGroup,
    publicPublish,
    PublicQuery,
    TargetedPublish,
    DataPush,
    DataHelper
  },
  data() {
    return {
      activeName: 'publicPublish'
    }
  }
}
</script>

<style lang="scss" scoped>
.setting-container {
  width: 100%;
  display: flex;
  justify-content: center;

  .setting-tabs {
    border-radius: 8px;
    margin-top: 20px;
    width: 910px;
    min-height: 500px;
  }
}

::v-deep.el-tabs--left .el-tabs__nav-wrap.is-left::after {
  width: 0;
}

::v-deep .el-tabs--left .el-tabs__item {
  margin: 10px;
}

::v-deep .el-tabs--left .el-tabs__item.is-active {
  background-color: #e5f3fe;
  border-radius: 8px;
}

::v-deep .el-tabs__active-bar {
  display: none;
}

::v-deep.el-tabs--left .el-tabs__nav.is-left,
.el-tabs--left .el-tabs__nav.is-right,
.el-tabs--right .el-tabs__nav.is-left,
.el-tabs--right .el-tabs__nav.is-right {
  background-color: #ffffff !important;
  border-radius: 8px;
  float: left;
  //box-shadow: 0 2px 4px rgba(0, 0, 0, .12), 0 0 6px rgba(0, 0, 0, .04) !important;
}
</style>
