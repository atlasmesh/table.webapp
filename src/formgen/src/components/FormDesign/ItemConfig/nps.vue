<template>
  <div>
    <el-form-item label="量级设置">
      <el-input-number v-model="activeData.table.level" :min="1" :max="10" label="描述文字" />
    </el-form-item>
    <el-form-item v-if="activeData.table.copyWriting" label="最低分文案">
      <el-input v-model="activeData.table.copyWriting.min" placeholder="请输入最低分文案" />
    </el-form-item>
    <el-form-item v-if="activeData.table.copyWriting" label="最高分文案">
      <el-input v-model="activeData.table.copyWriting.max" placeholder="请输入最高分文案" />
    </el-form-item>
  </div>
</template>
<script>
export default {
  name: 'ConfigItemNps',
  components: {},
  props: ['activeData'],
  data() {
    return {}
  },
  computed: {
    styleObject() {
      return {
        '--color': this.activeData.iconColor || '#f7ba2a'
      }
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped></style>
