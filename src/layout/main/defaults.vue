<template>
  <el-container class="layout-container">
    <LayoutAside />
    <el-container class="flex-center layout-backtop">
      <LayoutHeader v-if="isFixedHeader" />
      <el-scrollbar ref="layoutDefaultsScrollbarRef">
        <LayoutHeader v-if="!isFixedHeader" />
        <LayoutMain />
      </el-scrollbar>
    </el-container>
    <el-backtop target=".layout-backtop .el-scrollbar__wrap" />
  </el-container>
</template>

<script>
import LayoutAside from '@/layout/component/aside.vue'
import LayoutHeader from '@/layout/component/header.vue'
import LayoutMain from '@/layout/component/main.vue'
export default {
  name: 'LayoutDefaults',
  components: { LayoutAside, LayoutHeader, LayoutMain },
  data() {
    return {}
  },
  computed: {
    // 是否开启固定 header
    isFixedHeader() {
      return this.$store.state.themeConfig.themeConfig.isFixedHeader
    }
  },
  watch: {
    // 监听路由的变化
    $route: {
      handler() {
        this.$refs.layoutDefaultsScrollbarRef.wrap.scrollTop = 0
      },
      deep: true
    }
  }
}
</script>
