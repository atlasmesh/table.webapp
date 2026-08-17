<template>
  <el-card>
    <div slot="header">
      <span>指定用户填写</span>
      <span class="desc-text ml10">将向目标指定用户发布表单，可在待填表单中查看</span>
    </div>
    <div class="publish-content">
      <el-row :gutter="15">
        <el-col :span="1.5">
          <el-button icon="el-icon-user" plain size="mini" type="primary" @click="handleAssignUser">
            分配用户
          </el-button>
          <el-button icon="el-icon-menu" plain size="mini" type="success" @click="handleAssignDept">
            分配部门
          </el-button>
          <el-button icon="el-icon-wallet" plain size="mini" type="info" @click="handleAssignRole">
            分配角色
          </el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="danger" plain icon="el-icon-delete" size="mini" @click="handleDeleteAssignUser()">
            删除
          </el-button>
        </el-col>
      </el-row>
      <el-divider />
      <el-table v-loading="loading" :data="todoList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="昵称" align="center" prop="userName" />
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 0" type="danger">未完成</el-tag>
            <el-tag v-else type="success">已完成</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="完成时间" align="center" prop="updateTime" />
        <el-table-column label="指派时间" align="center" prop="createTime" />
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template slot-scope="scope">
            <el-button size="mini" type="text" icon="el-icon-delete" @click="handleDeleteAssignUser(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="queryTodoFormList"
      />
    </div>
    <user-choose-table ref="userChooseTable" :noRecord="true" @submit="handleSubmitAssignUser" />
    <role-choose-table ref="roleChooseTable" @submit="handleSubmitAssignRole" />
    <dept-choose-tree ref="deptChooseTree" @submit="handleSubmitAssignDept" />
  </el-card>
</template>

<script>
import UserChooseTable from '@/views/system/user/chooseTable'
import { assignTodo, delTodo, listAllTodo } from '@/api/project/todo'
import RoleChooseTable from '@/views/system/role/chooseTable.vue'
import DeptChooseTree from '@/views/system/dept/chooseTree.vue'

export default {
  name: 'TargetedPublish',
  components: {
    DeptChooseTree,
    RoleChooseTable,
    UserChooseTable
  },
  data() {
    return {
      formKey: '',
      loading: false,
      // 总条数
      total: 0,
      // 待填写表单表格数据
      todoList: [],
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        formKey: ''
      },
      ids: []
    }
  },
  created() {
    this.formKey = this.$route.query.key
    this.queryTodoFormList()
  },
  methods: {
    queryTodoFormList() {
      this.loading = true
      // 查询
      this.queryParams.formKey = this.formKey
      listAllTodo(this.queryParams).then((response) => {
        this.todoList = response.data.records
        this.total = response.data.total
        this.loading = false
      })
    },
    handleAssignUser() {
      this.$refs.userChooseTable.showDialog([])
    },
    handleAssignDept() {
      this.$refs.deptChooseTree.showDialog([])
    },
    handleAssignRole() {
      this.$refs.roleChooseTable.showDialog([])
    },
    handleSubmitAssignUser(val) {
      const userIdList = val.map((item) => item.id)
      assignTodo({
        formKey: this.formKey,
        userIdList: userIdList
      }).then((response) => {
        this.msgSuccess('分配成功')
        this.queryTodoFormList()
      })
    },
    handleSubmitAssignDept(val) {
      let tempDeptList = []
      // 递归获取 如果val里面得item里面有children 就递归获取
      const getDeptList = (val) => {
        val.forEach((item) => {
          if (item.children) {
            tempDeptList.push({ id: item.id, label: item.label })
            getDeptList(item.children)
          } else {
            tempDeptList.push(item)
          }
        })
      }
      getDeptList(val)
      const deptIdList = val.map((item) => item.id)
      assignTodo({
        formKey: this.formKey,
        deptIdList: deptIdList
      }).then((response) => {
        this.msgSuccess('分配成功')
        this.queryTodoFormList()
      })
    },
    handleSubmitAssignRole(val) {
      const roleIdList = val.map((item) => item.id)
      assignTodo({
        formKey: this.formKey,
        roleIdList: roleIdList
      }).then((response) => {
        this.msgSuccess('分配成功')
        this.queryTodoFormList()
      })
    },
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.id)
    },
    handleDeleteAssignUser(row) {
      const ids = row ? [row.id] : this.ids
      this.$confirm('将取消选中指定用户填写, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          delTodo({ dataIdList: ids, formKey: this.formKey }).then((response) => {
            this.msgSuccess('取消成功')
            this.queryTodoFormList()
          })
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.publish-content {
  padding: 20px;
}

.auth-obj-tag {
  margin: 2px;
}
</style>
