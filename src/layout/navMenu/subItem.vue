<template>
  <div>
    <template v-for="val in chil">
      <el-submenu v-if="val.children && val.children.length > 0" :key="val.path" :index="val.path">
        <template slot="title">
          <i :class="val.meta.icon" />
          <span>{{ $t(val.meta.title) }}</span>
        </template>
        <sub-item :chil="val.children" />
      </el-submenu>
      <el-menu-item v-else :key="val.path" :index="val.path">
        <template v-if="!val.meta.isLink || (val.meta.isLink && val.meta.isIframe)">
          <i :class="val.meta.icon ? val.meta.icon : ''" />
          <span>{{ $t(val.meta.title) }}</span>
        </template>
        <template v-else>
          <a :href="val.meta.isLink" target="_blank">
            <i :class="val.meta.icon ? val.meta.icon : ''" />
            {{ $t(val.meta.title) }}
          </a>
        </template>
      </el-menu-item>
    </template>
  </div>
</template>

<script>
export default {
  name: 'SubItem',
  props: {
    chil: {
      type: Array,
      default() {
        return []
      }
    }
  }
}
</script>
