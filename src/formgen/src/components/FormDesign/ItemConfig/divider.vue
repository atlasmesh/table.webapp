<template>
  <div>
    <el-form-item label="分割文案">
      <el-input v-model="activeData.content" placeholder="请输入分割线内文案" />
    </el-form-item>
  </div>
</template>

<script>
export default {
  name: 'ConfigItemDivider',
  props: ['activeData']
}
</script>

<style scoped></style>
