<template>
  <el-cascader v-model="changeValue" popper-class="t-cascader-popper" :options="getOptions()" v-bind="{ ...item }" />
</template>

<script>
import mixin from '../mixin'

export default {
  name: 'TCascader',
  mixins: [mixin],
  data() {
    return {}
  }
}
</script>

<style scoped>
test {
  color: rgba(95, 127, 157, 1);
}
</style>
