<template>
  <div class="app-container">
    <el-form v-show="showSearch" ref="queryForm" :inline="true" :model="queryParams" label-width="68px" size="small">
      <el-form-item label="敏感词" prop="word">
        <el-input v-model="queryParams.word" clearable placeholder="请输入敏感词" @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" size="mini" type="primary" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-alert
      class="mb10"
      title="敏感词设置需要点击刷新才能设置到系统，敏感词库量大的时候载入时间会比较长"
      type="warning"
    >
    </el-alert>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:sensitiveword:add']"
          icon="el-icon-plus"
          plain
          size="mini"
          type="primary"
          @click="handleAdd"
          >新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:sensitiveword:update']"
          :disabled="single"
          icon="el-icon-edit"
          plain
          size="mini"
          type="success"
          @click="handleUpdate"
          >修改
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:sensitiveword:delete']"
          :disabled="multiple"
          icon="el-icon-delete"
          plain
          size="mini"
          type="danger"
          @click="handleDelete"
          >删除
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:sensitiveword:add']"
          icon="el-icon-setting"
          plain
          size="mini"
          type="warning"
          @click="handleSetting"
          >配置
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['sys:sensitiveword:add']"
          icon="el-icon-setting"
          plain
          size="mini"
          type="info"
          @click="handleSyncWord"
          >刷新
        </el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="sensitiveWordList" @selection-change="handleSelectionChange">
      <el-table-column align="center" type="selection" width="55" />
      <el-table-column v-if="true" align="center" label="用户ID" prop="id" />
      <el-table-column align="center" label="敏感词" prop="word" />
      <el-table-column align="center" class-name="small-padding fixed-width" label="操作">
        <template slot-scope="scope">
          <el-button
            v-hasPermi="['sys:sensitiveword:update']"
            icon="el-icon-edit"
            size="mini"
            type="text"
            @click="handleUpdate(scope.row)"
            >修改
          </el-button>
          <el-button
            v-hasPermi="['sys:sensitiveword:delete']"
            icon="el-icon-delete"
            size="mini"
            type="text"
            @click="handleDelete(scope.row)"
            >删除
          </el-button>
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

    <!-- 添加或修改敏感词库对话框 -->
    <el-dialog :title="title" :visible.sync="open" append-to-body width="500px">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="敏感词" prop="word">
          <el-input v-model="form.word" placeholder="请输入敏感词" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog :visible.sync="settingDialogVisible" title="设置" width="30%">
      <el-form ref="form" :model="form" label-width="120px">
        <el-form-item label="开启敏感词">
          <el-switch v-model="settingForm.enableCheck"></el-switch>
        </el-form-item>
        <!--        <el-form-item label="加载系统词库">-->
        <!--          <template #label>-->
        <!--            加载系统词库-->
        <!--            <el-tooltip-->
        <!--              class="item"-->
        <!--              content="系统词库默认会比较严格，如果出现误判请关闭"-->
        <!--              effect="dark"-->
        <!--              placement="left"-->
        <!--            >-->
        <!--              <i class="el-icon-question" />-->
        <!--            </el-tooltip>-->
        <!--          </template>-->
        <!--          <el-switch v-model="settingForm.loadDefaultWord"></el-switch>-->
        <!--        </el-form-item>-->
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleSaveSetting">确 定</el-button>
        <el-button @click="settingDialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  addSensitiveWord,
  delSensitiveWord,
  getSensitiveWord,
  listSensitiveWord,
  syncWords,
  updateSensitiveWord
} from '@/api/system/sensitiveword'
import { getEnvConfigValue, saveEnvConfig } from '@/api/system/config'

export default {
  name: 'SensitiveWordMange',
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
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
      // 敏感词库表格数据
      sensitiveWordList: [],
      // 弹出层标题
      title: '',
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        word: undefined
      },
      // 设置dialog
      settingDialogVisible: false,
      settingForm: {
        enableCheck: false,
        loadDefaultWord: false
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        id: [{ required: true, message: '用户ID不能为空', trigger: 'blur' }],
        word: [{ required: true, message: '敏感词不能为空', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getList()
    getEnvConfigValue('sensitiveWordEnvConfig').then((response) => {
      if (response.data) {
        this.settingForm = JSON.parse(response.data)
      }
    })
  },
  methods: {
    /** 查询敏感词库列表 */
    getList() {
      this.loading = true
      listSensitiveWord(this.queryParams).then((response) => {
        this.sensitiveWordList = response.data.records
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
        id: undefined,
        word: undefined,
        createTime: undefined,
        updateTime: undefined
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
      this.handleQuery()
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset()
      this.open = true
      this.title = '添加敏感词库'
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true
      this.reset()
      const id = row.id || this.ids
      getSensitiveWord(id).then((response) => {
        this.loading = false
        this.form = response.data
        this.open = true
        this.title = '修改敏感词库'
      })
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs['form'].validate((valid) => {
        if (valid) {
          this.buttonLoading = true
          this.form.type = 1
          if (this.form.id != null) {
            updateSensitiveWord(this.form)
              .then((response) => {
                this.msgSuccess('修改成功')
                this.open = false
                this.getList()
              })
              .finally(() => {
                this.buttonLoading = false
              })
          } else {
            addSensitiveWord(this.form)
              .then((response) => {
                this.msgSuccess('新增成功')
                this.open = false
                this.getList()
              })
              .finally(() => {
                this.buttonLoading = false
              })
          }
        }
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids
      this.$confirm('是否确认删除敏感词库编号为"' + ids + '"的数据项？')
        .then(() => {
          this.loading = true
          return delSensitiveWord(ids)
        })
        .then(() => {
          this.loading = false
          this.getList()
          this.msgSuccess('删除成功')
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false
        })
    },
    handleSetting() {
      this.settingDialogVisible = true
    },
    handleSaveSetting() {
      this.settingDialogVisible = false
      saveEnvConfig({
        envKey: 'sensitiveWordEnvConfig',
        envValue: this.settingForm
      }).then((response) => {
        this.msgSuccess('保存成功')
      })
      this.settingDialogVisible = false
    },
    handleSyncWord() {
      this.$confirm('将刷新配置的敏感词到系统中，耗时较长，刷新成功之前配置的敏感词不会生效!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          syncWords().then((res) => {
            this.$message({
              type: 'success',
              message: '操作成功!'
            })
          })
        })
        .catch(() => {})
    }
  }
}
</script>
