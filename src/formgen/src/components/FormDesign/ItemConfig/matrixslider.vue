<template>
  <div>
    <el-form-item>
      <span slot="label">
        选择组织架构
        <el-tooltip class="item" content="支持选择系统组织架构作为评选对象" effect="dark" placement="top-start">
          <i class="el-icon-question" />
        </el-tooltip>
      </span>
      <el-switch v-model="activeData.isSelectOrganization" />
    </el-form-item>
    <el-form-item v-if="activeData.min !== undefined" label="最小值">
      <el-input-number v-model="activeData.min" :min="1" :max="activeData.max" label="请输入最小值" />
    </el-form-item>
    <el-form-item v-if="activeData.max" label="最大值">
      <el-input-number v-model="activeData.max" :min="activeData.min" label="请输入最大值" />
    </el-form-item>
    <el-form-item label="单位">
      <el-input v-model="activeData.unit" placeholder="请输入单位" />
    </el-form-item>
    <matrix-option :active-data="activeData" />
  </div>
</template>
<script>
import MatrixOption from './matrix'
import draggable from 'vuedraggable'

export default {
  name: 'ConfigItemMatrixSlider',
  components: {
    MatrixOption,
    draggable
  },
  props: ['activeData'],
  data() {
    return {}
  },
  computed: {},
  methods: {}
}
</script>

<style lang="scss" scoped></style>
