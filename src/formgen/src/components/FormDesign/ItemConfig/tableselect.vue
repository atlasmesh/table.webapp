<template>
  <div :key="renderKey">
    <el-form-item label="首列名称">
      <el-input v-model="activeData.firstColName" />
    </el-form-item>
    <el-form-item>
      <span slot="label">
        选择组织架构
        <el-tooltip class="item" content="支持选择系统组织架构作为评选对象" effect="dark" placement="top-start">
          <i class="el-icon-question" />
        </el-tooltip>
      </span>
      <el-switch v-model="activeData.isSelectOrganization" />
    </el-form-item>
    <matrix-option :active-data="activeData" />
    <el-divider>表格选项</el-divider>
    <p class="desc-text" style="text-align: center">点击表格的单元格选中进行设置</p>
    <div v-if="isShowOptionConfig" class="mt10">
      <el-form-item label="类型">
        <el-select v-model="activeData.currentRowAndCol.type" @change="handleChangeOptionType">
          <el-option label="单选" value="RADIO"></el-option>
          <el-option label="多选" value="CHECKBOX"></el-option>
        </el-select>
      </el-form-item>
    </div>
    <draggable
      v-if="isShowOptionConfig"
      :animation="340"
      :list="
        activeData.tableOptions[activeData.currentRowAndCol.rowIndex][activeData.currentRowAndCol.colIndex].options
      "
      group="selectItem"
      handle=".option-drag"
    >
      <div
        v-for="(item, index) in activeData.tableOptions[activeData.currentRowAndCol.rowIndex][
          activeData.currentRowAndCol.colIndex
        ].options"
        :key="index"
        class="select-item"
      >
        <div class="select-line-icon option-drag">
          <i class="el-icon-s-operation" />
        </div>
        <el-input v-model="item.label" placeholder="选项名" size="small" />
        <div
          class="close-btn select-line-icon"
          @click="
            activeData.tableOptions[activeData.currentRowAndCol.rowIndex][
              activeData.currentRowAndCol.colIndex
            ].options.splice(index, 1)
          "
        >
          <i class="el-icon-remove-outline" />
        </div>
      </div>
    </draggable>
    <div>
      <el-button
        icon="el-icon-circle-plus-outline"
        style="padding-bottom: 0; margin-left: 20px"
        type="text"
        @click="addSelectItem"
      >
        添加选项
      </el-button>
    </div>
  </div>
</template>
<script>
import MatrixOption from './matrix'

import draggable from 'vuedraggable'

export default {
  name: 'ConfigItemTableSelect',
  components: {
    MatrixOption,
    draggable
  },
  props: ['activeData'],
  data() {
    return {
      renderKey: new Date().getTime()
    }
  },
  watch: {
    'activeData.table': {
      handler(val) {
        if (val) {
          // 初始化默认选项
          for (let rowI = 0; rowI < val.rows.length; rowI++) {
            for (let colI = 0; colI < val.columns.length; colI++) {
              let row = this.activeData.tableOptions[rowI]
              if (!row) {
                row = []
                this.$set(this.activeData.tableOptions, rowI, [])
              }
              let col = row[colI]
              if (!col) {
                col = {
                  type: 'RADIO',
                  options: [
                    {
                      label: '选项1',
                      score: 1
                    }
                  ]
                }
                this.$set(this.activeData.tableOptions[rowI], colI, col)
              }
            }
          }
        }
      },
      deep: true
    },
    'activeData.currentRowAndCol': {
      handler(val) {
        if (val) {
          // 强制刷新组件数据渲染 不然会出现数据不同步的问题
          this.renderKey = new Date().getTime()
        }
      },
      deep: true
    }
  },
  computed: {
    isShowOptionConfig() {
      const activeData = this.activeData
      const tableOptions = this.activeData.tableOptions
      return (
        tableOptions[activeData.currentRowAndCol.rowIndex] &&
        tableOptions[activeData.currentRowAndCol.rowIndex][activeData.currentRowAndCol.colIndex]
      )
    }
  },
  methods: {
    handleChange() {
      this.$set(this.activeData.config, 'defaultValue', {})
    },
    addSelectItem() {
      const rowIndex = this.activeData.currentRowAndCol.rowIndex
      const colIndex = this.activeData.currentRowAndCol.colIndex
      let rowColData = this.activeData.tableOptions[rowIndex][colIndex]
      rowColData.options.push({
        label: '选项',
        score: 1
      })
      this.$set(this.activeData.tableOptions[rowIndex], colIndex, rowColData)
    },
    handleChangeOptionType(val) {
      // 找到id 填充默认值 不然这个checkbox会报错
      const rowIndex = this.activeData.currentRowAndCol.rowIndex
      const colIndex = this.activeData.currentRowAndCol.colIndex
      let rowId = this.activeData.table.rows[rowIndex].id
      let colId = this.activeData.table.columns[colIndex].id
      const rowValData = this.activeData.config.defaultValue[rowId]
      if (!rowValData) {
        this.$set(this.activeData.config.defaultValue, `${rowId}`, {})
      }
      if (val === 'CHECKBOX') {
        this.$set(this.activeData.config.defaultValue[`${rowId}`], `${colId}`, [])
      } else {
        this.$set(this.activeData.config.defaultValue[`${rowId}`], `${colId}`, '')
      }
      console.log(JSON.stringify(this.activeData.config.defaultValue))
      let rowColData = this.activeData.tableOptions[rowIndex][colIndex]
      rowColData.type = val
      this.$set(this.activeData.tableOptions[rowIndex], colIndex, rowColData)
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../../assets/styles/config/options.scss';
</style>
