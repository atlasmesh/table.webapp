<template>
  <div>
    <!--    <el-form-item-->
    <!--      label="选项分隔符"-->
    <!--    >-->
    <!--      <el-input-->
    <!--        v-model="activeData.separator"-->
    <!--        placeholder="请输入选项分隔符"-->
    <!--      />-->
    <!--    </el-form-item>-->

    <!--          <el-FormItem-item-->
    <!--            v-if="activeData.config.tag === 'el-cascader'"-->
    <!--            label="任选层级"-->
    <!--          >-->
    <!--            <el-switch v-model="activeData.props.props.checkStrictly" />-->
    <!--          </el-FormItem-item>-->
    <!--    <el-form-item-->
    <!--      label="是否多选"-->
    <!--    >-->
    <!--      <el-switch v-model="activeData.props.props.multiple" />-->
    <!--    </el-form-item>-->
    <el-form-item label="展示全路径">
      <el-switch v-model="activeData['show-all-levels']" />
    </el-form-item>
    <el-form-item label="可否筛选">
      <el-switch v-model="activeData.filterable" />
    </el-form-item>
    <template>
      <el-divider>选项</el-divider>
      <el-radio-group v-model="activeData.config.optionsType" size="mini">
        <el-radio-button :label="0"> 静态数据</el-radio-button>
        <el-radio-button :label="1"> 动态数据</el-radio-button>
      </el-radio-group>

      <!-- 远程赋值配置 -->
      <div v-if="activeData.config.optionsType === 1">
        <el-input
          v-model="activeData.config.dynamicOptions.url"
          placeholder="https://api.tduckcloud.com/xxx.json"
          size="mini"
          @change="handleReQueryOptionsData"
        >
          <template slot="prepend"> 接口url</template>
        </el-input>
        <el-input
          v-model="activeData.config.dynamicOptions.dataPath"
          placeholder="data"
          size="mini"
          @change="handleReQueryOptionsData"
        >
          <template slot="prepend"> 列表数据jsonPath</template>
        </el-input>
        <el-input
          v-model="activeData.config.dynamicOptions.valueField"
          placeholder="value"
          size="mini"
          @change="handleReQueryOptionsData"
        >
          <template slot="prepend"> 值字段</template>
        </el-input>
        <el-input
          v-model="activeData.config.dynamicOptions.labelField"
          placeholder="label"
          size="mini"
          @change="handleReQueryOptionsData"
        >
          <template slot="prepend"> 标签字段</template>
        </el-input>
        <el-input
          v-model="activeData.config.dynamicOptions.childrenField"
          placeholder="chidren"
          size="mini"
          @change="handleReQueryOptionsData"
        >
          <template slot="prepend"> 子节点字段</template>
        </el-input>
      </div>

      <div v-else>
        <!-- 级联选择静态树 -->
        <el-tree :data="treeData" :expand-on-click-node="false" default-expand-all node-key="id">
          <div slot-scope="{ node, data }" class="custom-tree-node">
            <span>{{ node.label }}</span>
            <span class="node-operation">
              <i v-if="data.level < 4" class="el-icon-plus" title="添加" @click="append(data)" />
              <i class="el-icon-delete" title="删除" @click="remove(node, data)" />
            </span>
          </div>
        </el-tree>
        <div style="margin-left: 20px">
          <el-button icon="el-icon-circle-plus-outline" style="padding-bottom: 0" type="text" @click="addTreeItem">
            添加
          </el-button>
          <div>
            <el-button type="text" @click="batchEditTreeItem">批量编辑</el-button>
          </div>
        </div>
        <el-divider />
      </div>
      <treeNode-dialog :visible.sync="dialogVisible" title="添加选项" @commit="addNode" />
      <el-dialog
        title="批量编辑"
        :visible.sync="batchDialogVisible"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
      >
        <batch-treeNode-dialog ref="batch" v-if="batchDialogVisible" :treeData="treeData" @close="batchAddNode" />
        <div slot="footer">
          <el-button type="primary" @click="handelConfirm"> 确定</el-button>
          <el-button @click="batchDialogVisible = false"> 取消 </el-button>
        </div>
      </el-dialog>
    </template>
  </div>
</template>

<script>
import TreeNodeDialog from '../TreeNodeDialog'
import BatchTreeNodeDialog from '../BatchTreeNodeDialog'
import _cloneDeep from 'lodash/cloneDeep'
import _ from 'lodash'
import { execRemoteAPI } from '@/formgen/src/api/execRemoteAPI'

export default {
  name: 'ConfigItemCascader',
  components: {
    TreeNodeDialog,
    BatchTreeNodeDialog
  },
  props: ['activeData'],
  data() {
    return {
      dialogVisible: false,
      batchDialogVisible: false
    }
  },
  computed: {
    treeData() {
      const { options } = this.activeData.config

      const handelData = (list, index, id) => {
        list.forEach((item) => {
          item.level = index
          item.parentId = id || 0
          if (item.children && item.children.length) {
            handelData(item.children, index + 1, item.id)
          }
        })
        return list
      }
      return handelData(_cloneDeep(options), 1)
    }
  },
  methods: {
    async handleReQueryOptionsData() {
      const config = this.activeData.config
      // 数据为从接口获取
      let finalOptions = []
      if (config.optionsType && config.optionsType === 1) {
        execRemoteAPI.get(config.dynamicOptions.url).then((res) => {
          const options = _.get(res.data, config.dynamicOptions.dataPath)
          if (options && _.isArray(options)) {
            const dyOptions = options.map((op) => ({
              value: _.get(op, config.dynamicOptions.valueField),
              label: _.get(op, config.dynamicOptions.labelField),
              children: _.get(op, config.dynamicOptions.childrenField)
            }))
            finalOptions = dyOptions
          }
        })
      }
      this.activeData.config.options = finalOptions
    },
    addNode(data) {
      this.currentNode.push(data)
      this.activeData.config.options = _cloneDeep(this.treeData)
    },
    batchAddNode(data) {
      this.activeData.config.options = _cloneDeep(data)
      this.batchDialogVisible = false
    },
    addTreeItem() {
      this.dialogVisible = true
      this.currentNode = this.activeData.config.options
    },
    append(data) {
      if (!data.children) {
        this.$set(data, 'children', [])
      }
      this.dialogVisible = true
      this.currentNode = data.children
    },
    remove(node, data) {
      this.activeData.config.defaultValue = [] // 避免删除时报错
      const { parent } = node
      const children = parent.data.children || parent.data
      const index = children.findIndex((d) => d.id === data.id)
      children.splice(index, 1)
      this.activeData.config.options = _cloneDeep(this.treeData)
    },
    batchEditTreeItem() {
      this.batchDialogVisible = true
    },
    handelConfirm() {
      this.$refs.batch.handelConfirm()
    }
  }
}
</script>

<style scoped></style>
