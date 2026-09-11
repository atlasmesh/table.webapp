<template>
  <el-container class="layout-container">
    <ColumnsAside />
    <div class="layout-columns-warp">
      <LayoutAside />
      <el-container class="flex-center layout-backtop">
        <LayoutHeader v-if="isFixedHeader" />
        <el-scrollbar>
          <LayoutHeader v-if="!isFixedHeader" />
          <LayoutMain />
        </el-scrollbar>
      </el-container>
    </div>
    <el-backtop target=".layout-backtop .el-scrollbar__wrap" />
  </el-container>
</template>

<script>
import LayoutAside from '@/layout/component/aside.vue'
import LayoutHeader from '@/layout/component/header.vue'
import LayoutMain from '@/layout/component/main.vue'
import ColumnsAside from '@/layout/component/columnsAside.vue'
export default {
  name: 'LayoutColumns',
  components: { LayoutAside, LayoutHeader, LayoutMain, ColumnsAside },
  computed: {
    // 是否开启固定 header
    isFixedHeader() {
      return this.$store.state.themeConfig.themeConfig.isFixedHeader
    }
  }
}
</script>
