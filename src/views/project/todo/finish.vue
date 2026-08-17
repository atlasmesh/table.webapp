<template>
  <div class="app-container">
    <el-form v-show="showSearch" ref="queryForm" :inline="true" :model="queryParams" label-width="68px">
      <el-form-item label="表单名称" prop="formName">
        <el-input
          v-model="queryParams.formName"
          clearable
          placeholder="请输入表单名称"
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="填写时间">
        <el-date-picker
          v-model="queryParams.beginDateTime"
          placeholder="选择开始时间"
          style="width: 45%"
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
        />
        至
        <el-date-picker
          v-model="queryParams.endDateTime"
          :default-time="'23:59:59'"
          placeholder="选择结束时间"
          style="width: 45%"
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" size="mini" type="primary" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="finishList" @selection-change="handleSelectionChange">
      <el-table-column align="center" type="selection" width="55" />
      <el-table-column align="center" label="表单名称" prop="textName" />
      <el-table-column align="center" label="表单类型" prop="status">
        <template #default="scope">
          <el-tag type="success">{{ scope.row.typeDesc }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="填写时间" prop="createTime" />
      <el-table-column align="center" class-name="small-padding fixed-width" label="操作">
        <template slot-scope="scope">
          <el-button icon="el-icon-view" size="mini" type="text" @click="handleToView(scope.row)">查看</el-button>
          <el-button icon="el-icon-edit" size="mini" type="text" @click="handleToWrite(scope.row)">再次填写</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :limit.sync="queryParams.size"
      :page.sync="queryParams.current"
      :total="total"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { listMyFillFormRequest } from '@/api/project/data'

export default {
  name: 'FinishForm',
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 待填写表单表格数据
      finishList: [],
      // 弹出层标题
      title: '',
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        formName: '',
        beginDateTime: null,
        endDateTime: null
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.loading = true
      listMyFillFormRequest(this.queryParams).then((response) => {
        this.finishList = response.data.records
        this.total = response.data.total
        this.loading = false
      })
    },
    // 取消按钮
    cancel() {
      this.open = false
      this.reset()
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        formKey: null,
        userId: null,
        status: 0,
        createTime: null,
        updateTime: null
      }
      this.resetForm('form')
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm')
      this.queryParams = {
        formName: '',
        beginDateTime: null,
        endDateTime: null
      }
      this.handleQuery()
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    handleToWrite(row) {
      let routeData = this.$router.resolve({
        path: `/s/${row.formKey}`
      })
      window.open(routeData.location.path, '_blank')
    },
    handleToView(row) {
      let routeData = this.$router.resolve({
        path: `/project/form/data/view`,
        query: { dataId: row.id }
      })
      window.open(routeData.href, '_blank')
    }
  }
}
</script>
