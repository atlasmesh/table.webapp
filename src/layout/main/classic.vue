<template>
  <el-container class="layout-container flex-center">
    <LayoutHeader />
    <el-container class="layout-mian-height-50">
      <LayoutAside />
      <div class="flex-center layout-backtop">
        <TagsView v-if="getThemeConfig.isTagsview" />
        <LayoutMain />
      </div>
    </el-container>
    <el-backtop target=".layout-backtop .el-main .el-scrollbar__wrap" />
  </el-container>
</template>

<script>
import LayoutAside from '@/layout/component/aside.vue'
import LayoutHeader from '@/layout/component/header.vue'
import LayoutMain from '@/layout/component/main.vue'
import TagsView from '@/layout/navBars/tagsView/tagsView.vue'
export default {
  name: 'LayoutClassic',
  components: { LayoutAside, LayoutHeader, LayoutMain, TagsView },
  computed: {
    // 获取布局配置信息
    getThemeConfig() {
      return this.$store.state.themeConfig.themeConfig
    }
  }
}
</script>
