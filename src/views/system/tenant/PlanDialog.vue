<template>
  <el-dialog title="套餐管理" :visible.sync="visible" width="900px" append-to-body @open="load">
    <el-button type="primary" size="mini" icon="el-icon-plus" @click="openEditor()">新增套餐</el-button>
    <el-table v-loading="loading" :data="plans" class="plan-table">
      <el-table-column label="代码" prop="planCode" min-width="110" />
      <el-table-column label="名称" prop="planName" min-width="120" />
      <el-table-column label="用户上限" prop="userLimit" width="100" align="center" />
      <el-table-column label="存储上限(MB)" prop="storageLimitMb" width="130" align="center" />
      <el-table-column label="预警阈值" width="100" align="center">
        <template slot-scope="scope">{{ scope.row.warningThreshold }}%</template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.status"
            :active-value="0"
            :inactive-value="1"
            @change="changeStatus(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80" align="center">
        <template slot-scope="scope">
          <el-button type="text" size="mini" @click="openEditor(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="query.current"
      :limit.sync="query.size"
      @pagination="load"
    />

    <el-dialog :title="form.id ? '编辑套餐' : '新增套餐'" :visible.sync="editorVisible" width="650px" append-to-body>
      <el-form ref="planForm" :model="form" :rules="rules" label-width="115px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="套餐代码" prop="planCode">
              <el-input v-model="form.planCode" :disabled="Boolean(form.id)" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="套餐名称" prop="planName"><el-input v-model="form.planName" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="用户上限" prop="userLimit">
              <el-input-number v-model="form.userLimit" :min="1" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="存储(MB)" prop="storageLimitMb">
              <el-input-number v-model="form.storageLimitMb" :min="1" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预警阈值" prop="warningThreshold">
              <el-input-number v-model="form.warningThreshold" :min="1" :max="100" controls-position="right" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="权限矩阵" prop="permissions">
          <el-input
            v-model="form.permissions"
            type="textarea"
            :rows="6"
            placeholder="每行或逗号分隔。* 表示全部；也可使用 form:*:* 这类分段通配符。"
          />
          <div class="permission-hint">系统现有权限：{{ permissionPreview }}</div>
        </el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <div slot="footer">
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
        <el-button @click="editorVisible = false">取消</el-button>
      </div>
    </el-dialog>
  </el-dialog>
</template>

<script>
import {
  createTenantPlan,
  listPlanPermissions,
  listTenantPlans,
  updateTenantPlan,
  updateTenantPlanStatus
} from '@/api/system/tenant'

export default {
  name: 'TenantPlanDialog',
  props: { value: { type: Boolean, default: false } },
  data() {
    return {
      loading: false,
      saving: false,
      editorVisible: false,
      plans: [],
      total: 0,
      query: { current: 1, size: 10 },
      permissions: {},
      form: {},
      rules: {
        planCode: [
          { required: true, message: '请输入套餐代码', trigger: 'blur' },
          { pattern: /^[a-z0-9][a-z0-9-]{1,62}$/, message: '仅支持小写字母、数字和短横线', trigger: 'blur' }
        ],
        planName: [{ required: true, message: '请输入套餐名称', trigger: 'blur' }],
        permissions: [{ required: true, message: '请输入权限矩阵；全部权限请填写 *', trigger: 'blur' }]
      }
    }
  },
  computed: {
    visible: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    },
    permissionPreview() {
      const values = Object.keys(this.permissions)
      if (!values.length) return '加载中…'
      return values.slice(0, 12).join('、') + (values.length > 12 ? ` 等 ${values.length} 项` : '')
    }
  },
  methods: {
    load() {
      this.loading = true
      Promise.all([listTenantPlans(this.query), listPlanPermissions()])
        .then(([planResponse, permissionResponse]) => {
          this.plans = planResponse.data.records
          this.total = planResponse.data.total
          this.permissions = permissionResponse.data || {}
        })
        .finally(() => {
          this.loading = false
        })
    },
    openEditor(row) {
      this.form = row
        ? { ...row }
        : {
            planCode: '',
            planName: '',
            userLimit: 100,
            storageLimitMb: 10240,
            warningThreshold: 80,
            permissions: '*',
            remark: ''
          }
      this.editorVisible = true
      this.$nextTick(() => this.$refs.planForm && this.$refs.planForm.clearValidate())
    },
    save() {
      this.$refs.planForm.validate((valid) => {
        if (!valid) return
        this.saving = true
        const request = this.form.id ? updateTenantPlan : createTenantPlan
        request(this.form)
          .then(() => {
            this.msgSuccess('套餐保存成功，使用该套餐的用户需重新登录')
            this.editorVisible = false
            this.load()
            this.$emit('changed')
          })
          .finally(() => {
            this.saving = false
          })
      })
    },
    changeStatus(row) {
      updateTenantPlanStatus({ id: row.id, status: row.status })
        .then(() => {
          this.msgSuccess('套餐状态已更新')
          this.$emit('changed')
        })
        .catch(() => {
          row.status = row.status === 0 ? 1 : 0
        })
    }
  }
}
</script>

<style scoped>
.plan-table {
  margin-top: 12px;
}
.permission-hint {
  color: #909399;
  font-size: 12px;
  line-height: 20px;
  margin-top: 5px;
}
</style>
