<template>
  <div class="app-container">
    <el-form v-show="showSearch" ref="queryForm" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="消息标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入消息标题"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="接收人" prop="receiver">
        <el-input
          v-model="queryParams.receiver"
          placeholder="请输入接收人"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="推送状态" prop="sendStatus">
        <el-select v-model="queryParams.sendStatus" placeholder="请选择推送状态 " clearable size="small">
          <el-option label="未推送" value="NOT" />
          <el-option label="成功" value="SUCCESS" />
          <el-option label="失败" value="FAIL" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery"> 搜索 </el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"> 重置 </el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:msg:delete']"
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
        >
          删除
        </el-button>
      </el-col>
      <right-toolbar :show-search.sync="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="msgList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" fixed align="center" prop="id" />
      <el-table-column label="消息标题" width="200" fixed align="center" prop="title" show-overflow-tooltip />
      <el-table-column label="发送方式" width="200" align="center" prop="typeDesc" />
      <el-table-column label="接收人" width="300" align="center" prop="receiver" />
      <el-table-column label="参数" align="center">
        <template slot-scope="scope">
          <el-button type="text" @click="handleDesc(scope.row.msgParams)">详情</el-button>
        </template>
      </el-table-column>
      <el-table-column label="推送内容" align="center" prop="content" show-overflow-tooltip>
        <template slot-scope="scope">
          <el-button type="text" @click="handleDesc(scope.row.content)">详情</el-button>
        </template>
      </el-table-column>
      <el-table-column label="推送时间" align="center" prop="sendTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.sendTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="推送状态" align="center" prop="sendStatusDesc" />
      <el-table-column label="发送次数" align="center" prop="sendNum" />
      <el-table-column label="推送失败原因" align="center" prop="result" show-overflow-tooltip />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            v-hasPermi="['sys:msg:delete']"
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="详情" :visible.sync="dialogVisible" width="40%">
      <span>{{ this.dialogDesc }}</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">好 的</el-button>
      </span>
    </el-dialog>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { delMessage, listMessage } from '@/api/system/message.js'

export default {
  name: 'Msg',
  data() {
    return {
      //参数详情
      dialogDesc: '',
      //参数详情遮罩
      dialogVisible: false,
      // 遮罩层
      loading: true,
      // 导出遮罩层
      exportLoading: false,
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
      // msg表格数据
      msgList: [],
      // 弹出层标题
      title: '',
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        title: null,
        type: null,
        receiver: null,
        sendTime: null,
        sendStatus: null,
        params: {
          orderByColumn: 'createTime',
          isAsc: false
        }
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    /** 查询msg列表 */
    getList() {
      this.loading = true
      listMessage(this.queryParams).then((response) => {
        this.msgList = response.data.records
        this.total = response.data.total
        this.loading = false
      })
    },
    // 取消按钮
    cancel() {
      this.open = false
      this.reset()
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm')
      this.handleQuery()
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids
      this.$confirm('是否确认删除msg编号为"' + ids + '"的数据项？')
        .then(function () {
          return delMessage(ids)
        })
        .then(() => {
          this.getList()
          this.msgSuccess('删除成功')
        })
        .catch(() => {})
    },
    /* 详情弹窗*/
    handleDesc(desc) {
      this.dialogVisible = true
      this.dialogDesc = desc
    }
  }
}
</script>
