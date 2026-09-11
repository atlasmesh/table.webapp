<template>
  <el-header class="layout-header" :height="setHeaderHeight">
    <NavBarsIndex />
  </el-header>
</template>

<script>
import NavBarsIndex from '@/layout/navBars/index.vue'
export default {
  name: 'LayoutHeader',
  components: { NavBarsIndex },
  data() {
    return {}
  },
  computed: {
    // 设置顶部 header 的具体高度
    setHeaderHeight() {
      let { isTagsview, layout } = this.$store.state.themeConfig.themeConfig
      if (isTagsview && layout !== 'classic' && !this.$store.getters['viewport/isMobile']) return '84px'
      else return '50px'
    }
  }
}
</script>
