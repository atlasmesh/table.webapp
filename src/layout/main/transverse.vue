<template>
  <el-container class="layout-container flex-center layout-backtop">
    <LayoutHeader />
    <LayoutMain />
    <el-backtop target=".layout-backtop .el-main .el-scrollbar__wrap" />
  </el-container>
</template>

<script>
import LayoutHeader from '@/layout/component/header.vue'
import LayoutMain from '@/layout/component/main.vue'
export default {
  name: 'LayoutTransverse',
  components: { LayoutHeader, LayoutMain }
}
</script>
