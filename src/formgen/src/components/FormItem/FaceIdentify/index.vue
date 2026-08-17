<template>
  <el-input size="medium" v-bind="{ ...item }" placeholder="提交时完成验证" disabled readonly />
</template>

<script>
import mixin from '../mixin'

export default {
  name: 'FaceIdentify',
  mixins: [mixin]
}
</script>

<style scoped></style>
