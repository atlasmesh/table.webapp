<template>
  <div class="layout-footer mt15">
    <div class="layout-footer-warp">
      <div class="mt5" v-html="getThemeConfig.copyright" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'LayoutFooter',
  data() {
    return {}
  },
  computed: {
    getThemeConfig() {
      return this.$store.state.themeConfig.themeConfig
    }
  }
}
</script>

<style scoped lang="scss">
.layout-footer {
  width: 100%;
  display: flex;
  &-warp {
    margin: auto;
    color: #9e9e9e;
    text-align: center;
  }
}
</style>
