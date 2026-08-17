<template>
  <div class="project-table-view">
    <el-table
      :data="projectList"
      border
      empty-text="暂无数据"
      highlight-current-row
      style="width: 100%"
      @row-click="handleRowClick"
    >
      <el-table-column align="center" width="300" label="标题" prop="name">
        <template slot-scope="scope">
          <i v-if="scope.row.type == '3'" class="iconfont icon-wenjianjia" style="margin-left: 30px" />
          <span class="pl10 one-text-overflow">
            {{ scope.row.textName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column align="center" width="100" label="状态">
        <template slot-scope="scope">
          <span v-if="scope.row.type == '3'" />
          <span v-for="status in projectStatusList" v-else :key="status.code">
            <span v-if="status.code == scope.row.status">
              {{ status.name }}
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="类型" width="100">
        <template slot-scope="scope">
          <span v-if="scope.row.type == '3'">文件夹</span>
          <span v-else>
            <span>
              {{ getType(scope.row.type).name }}
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" prop="createTime" />
      <el-table-column align="center" label="更新时间" prop="updateTime" />
      <el-table-column align="center" label="创建人" prop="createUserName" />
      <el-table-column width="200" align="center" label="操作">
        <template slot-scope="scope">
          <div v-if="scope.row.type == '3'">
            <el-button type="text" @click.stop="$emit('renameFolder', scope.row)">
              <i class="el-icon-edit" />
              重命名
            </el-button>
            <span
              @click="
                (e) => {
                  e.stopPropagation()
                }
              "
            >
              <el-popconfirm title="确定删除该文件夹吗？" @confirm="deleteForm(scope.row.formKey)">
                <el-button slot="reference" class="text-danger" type="text">
                  <i class="el-icon-delete" />
                  删除
                </el-button>
              </el-popconfirm>
            </span>
          </div>
          <div v-else>
            <el-button type="text" @click="toProjectHandle(scope.row, 'editor')"> 编辑 </el-button>
            <span />
            <el-popconfirm
              v-if="scope.row.status == 2"
              title="确定停止收集该项目吗？"
              @confirm="stopProject(scope.row.formKey)"
            >
              <el-button slot="reference" class="text-danger" style="margin-left: 5px" type="text"> 停止 </el-button>
            </el-popconfirm>
            <el-popconfirm
              v-if="scope.row.status != 2"
              title="确定删除该项目吗？"
              @confirm="logicDeleteForm(scope.row.formKey)"
            >
              <el-button slot="reference" class="text-danger" style="margin-left: 5px" type="text"> 删除 </el-button>
            </el-popconfirm>
            <el-dropdown trigger="click" placement="top">
              <el-button type="text">
                <i class="el-icon-arrow-down el-icon--right" />
                更多
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-if="scope.row.status != 1"
                  icon="el-icon-data-analysis"
                  @click.native="toProjectHandle(scope.row, 'statistics')"
                >
                  统计
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="!type"
                  icon="el-icon-scissors"
                  @click.native="
                    () => {
                      $emit('move', scope.row)
                    }
                  "
                >
                  移动到
                </el-dropdown-item>
                <el-dropdown-item v-if="!type" icon="el-icon-document-copy" @click.native="handleCopyForm(scope.row)">
                  复制
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="详情" :visible.sync="dialogVisible" width="40%">
      <span>{{ this.dialogContent }}</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">好 的</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mixin from './mixin'

export default {
  name: 'MyFormTable',
  mixins: [mixin],
  data() {
    return {
      dialogVisible: false
    }
  },
  props: {
    projectList: {
      type: Array,
      default: () => {
        return []
      }
    },
    // 我的表单页还是协作页区分 默认为表单页 协作页某些内容不显示
    type: {
      type: String,
      default: ''
    }
  },
  methods: {
    handleRowClick(row, column, event) {
      if (row.type == 3) {
        this.$emit('enterFolder', row)
      }
    },
    /* 详情弹窗*/
    handleDesc(content) {
      this.dialogVisible = true
      this.dialogContent = content
    }
  }
}
</script>

<style scoped>
.project-table-view {
  margin-top: 20px;
  width: 100%;
}

.icon-wenjianjia {
  color: var(--color-primary);
}

.el-table tr {
  cursor: pointer;
}
</style>
