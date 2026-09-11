<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd">新建企业</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="el-icon-s-operation" size="mini" @click="planOpen = true"
          >套餐管理</el-button
        >
      </el-col>
      <right-toolbar :show-search="false" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="tenantList">
      <el-table-column label="企业 ID" prop="id" align="center" width="90" />
      <el-table-column label="企业代码" prop="tenantCode" min-width="130" />
      <el-table-column label="企业名称" prop="tenantName" min-width="160" />
      <el-table-column label="套餐" prop="planCode" align="center" width="110" />
      <el-table-column label="用户上限" prop="userLimit" align="center" width="100" />
      <el-table-column label="存储上限(MB)" prop="storageLimitMb" align="center" width="130" />
      <el-table-column label="已用存储" align="center" width="120">
        <template slot-scope="scope">{{ formatStorage(scope.row.storageUsedBytes) }}</template>
      </el-table-column>
      <el-table-column label="到期时间" prop="expireTime" align="center" width="180">
        <template slot-scope="scope">{{ scope.row.expireTime ? parseTime(scope.row.expireTime) : '长期' }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.status === 2" type="info">已归档</el-tag>
          <el-switch
            v-else
            v-model="scope.row.status"
            :active-value="0"
            :inactive-value="1"
            :disabled="scope.row.id === 1"
            @change="changeStatus(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" align="center" width="180">
        <template slot-scope="scope">{{ parseTime(scope.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="250" fixed="right">
        <template slot-scope="scope">
          <el-button type="text" size="mini" icon="el-icon-data-analysis" @click="handleUsage(scope.row)"
            >用量</el-button
          >
          <el-button type="text" size="mini" icon="el-icon-user" @click="handleMembers(scope.row)">成员</el-button>
          <el-button
            v-if="scope.row.status !== 2"
            type="text"
            size="mini"
            icon="el-icon-edit"
            @click="handleEdit(scope.row)"
            >编辑</el-button
          >
          <el-button
            v-if="scope.row.id !== 1 && scope.row.status !== 2"
            type="text"
            size="mini"
            class="danger-action"
            icon="el-icon-folder-delete"
            @click="handleArchive(scope.row)"
            >归档</el-button
          >
          <el-button
            v-if="scope.row.status === 2"
            type="text"
            size="mini"
            icon="el-icon-refresh-left"
            @click="handleRestore(scope.row)"
            >恢复</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />

    <el-dialog :title="editing ? '编辑企业' : '新建企业'" :visible.sync="open" width="620px" append-to-body>
      <el-alert
        v-if="!editing"
        title="创建后会自动生成企业根部门、企业管理员角色和管理员账号。企业代码创建后不能修改。"
        type="info"
        :closable="false"
        show-icon
        class="mb8"
      />
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="16">
          <el-col v-if="!editing" :span="12">
            <el-form-item label="企业代码" prop="tenantCode"
              ><el-input v-model="form.tenantCode" placeholder="例如 acme-cn"
            /></el-form-item>
          </el-col>
          <el-col :span="editing ? 24 : 12">
            <el-form-item label="企业名称" prop="tenantName"
              ><el-input v-model="form.tenantName" placeholder="企业或团队名称"
            /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="绑定域名" prop="domain">
          <el-input v-model="form.domain" placeholder="可选，例如 form.example.com，不含协议和路径" />
        </el-form-item>
        <el-form-item label="套餐" prop="planCode">
          <el-select v-model="form.planCode" placeholder="请选择套餐" style="width: 100%" @change="applyPlanDefaults">
            <el-option v-for="plan in planOptions" :key="plan.planCode" :label="plan.planName" :value="plan.planCode" />
          </el-select>
        </el-form-item>
        <el-row v-if="!editing" :gutter="16">
          <el-col :span="12">
            <el-form-item label="管理员账号" prop="adminUsername"
              ><el-input v-model="form.adminUsername" autocomplete="off"
            /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="管理员姓名" prop="adminNickname"
              ><el-input v-model="form.adminNickname"
            /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item v-if="!editing" label="管理员密码" prop="adminPassword">
          <el-input v-model="form.adminPassword" type="password" show-password autocomplete="new-password" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户上限" prop="userLimit">
              <el-input-number
                v-model="form.userLimit"
                :min="1"
                :max="selectedPlanUserLimit"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存储上限(MB)" prop="storageLimitMb">
              <el-input-number
                v-model="form.storageLimitMb"
                :min="1"
                :max="selectedPlanStorageLimit"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="到期时间" prop="expireTime">
          <el-date-picker
            v-model="form.expireTime"
            type="datetime"
            value-format="yyyy-MM-ddTHH:mm:ss"
            placeholder="不选择表示长期有效"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
        <el-button @click="open = false">取消</el-button>
      </div>
    </el-dialog>

    <el-dialog title="企业用量" :visible.sync="usageOpen" width="520px" append-to-body>
      <el-descriptions v-if="usage" :column="1" border>
        <el-descriptions-item label="企业">{{ usage.tenantName }}（{{ usage.tenantCode }}）</el-descriptions-item>
        <el-descriptions-item label="套餐">{{ usage.planCode }}</el-descriptions-item>
        <el-descriptions-item label="用户">
          {{ usage.userUsed }} / {{ usage.userLimit }}
          <el-progress
            :percentage="boundedPercent(usage.userUsagePercent)"
            :status="usage.userWarning ? 'warning' : undefined"
          />
        </el-descriptions-item>
        <el-descriptions-item label="存储">
          {{ formatStorage(usage.storageUsedBytes) }} / {{ formatStorage(usage.storageLimitBytes) }}
          <el-progress
            :percentage="boundedPercent(usage.storageUsagePercent)"
            :status="usage.storageWarning ? 'warning' : undefined"
          />
        </el-descriptions-item>
        <el-descriptions-item label="预警阈值">{{ usage.warningThreshold }}%</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <tenant-plan-dialog v-model="planOpen" @changed="loadPlanOptions" />
    <enterprise-member-dialog v-model="memberOpen" :tenant="selectedTenant" @changed="getList" />
  </div>
</template>

<script>
import {
  archiveTenant,
  createTenant,
  getTenant,
  getTenantUsage,
  listTenant,
  listTenantPlanOptions,
  restoreTenant,
  updateTenant,
  updateTenantStatus
} from '@/api/system/tenant'
import TenantPlanDialog from './PlanDialog.vue'
import EnterpriseMemberDialog from './MemberDialog.vue'
import { getPasswordPolicyError } from '@/utils/password-policy'

export default {
  name: 'Tenant',
  components: { TenantPlanDialog, EnterpriseMemberDialog },
  data() {
    const validatePassword = (rule, value, callback) => {
      const error = getPasswordPolicyError(value, '1')
      error ? callback(new Error(error)) : callback()
    }
    return {
      loading: false,
      submitting: false,
      open: false,
      editing: false,
      planOpen: false,
      usageOpen: false,
      memberOpen: false,
      selectedTenant: null,
      usage: null,
      total: 0,
      tenantList: [],
      planOptions: [],
      queryParams: { current: 1, size: 10 },
      form: {},
      rules: {
        tenantCode: [
          { required: true, message: '请输入企业代码', trigger: 'blur' },
          { pattern: /^[a-z0-9][a-z0-9-]{1,62}$/, message: '仅支持小写字母、数字和短横线，长度 2-63', trigger: 'blur' }
        ],
        tenantName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
        planCode: [{ required: true, message: '请选择套餐', trigger: 'change' }],
        domain: [{ pattern: /^$|^[A-Za-z0-9.-]+$/, message: '域名不能包含协议、端口或路径', trigger: 'blur' }],
        adminUsername: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
        adminNickname: [{ required: true, message: '请输入管理员姓名', trigger: 'blur' }],
        adminPassword: [
          { required: true, message: '请输入管理员密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    selectedPlan() {
      return this.planOptions.find((plan) => plan.planCode === this.form.planCode)
    },
    selectedPlanUserLimit() {
      return this.selectedPlan ? this.selectedPlan.userLimit : 1000000
    },
    selectedPlanStorageLimit() {
      return this.selectedPlan ? this.selectedPlan.storageLimitMb : 10485760
    }
  },
  created() {
    this.getList()
    this.loadPlanOptions()
  },
  methods: {
    getList() {
      this.loading = true
      listTenant(this.queryParams)
        .then((response) => {
          this.tenantList = response.data.records
          this.total = response.data.total
        })
        .finally(() => {
          this.loading = false
        })
    },
    loadPlanOptions() {
      return listTenantPlanOptions().then((response) => {
        this.planOptions = response.data || []
      })
    },
    applyPlanDefaults(planCode) {
      const plan = this.planOptions.find((item) => item.planCode === planCode)
      if (plan && !this.editing) {
        this.form.userLimit = plan.userLimit
        this.form.storageLimitMb = plan.storageLimitMb
      }
    },
    handleAdd() {
      this.editing = false
      this.form = {
        tenantCode: '',
        tenantName: '',
        domain: '',
        adminUsername: 'admin',
        adminNickname: '企业管理员',
        adminPassword: '',
        planCode: this.planOptions.length ? this.planOptions[0].planCode : 'default',
        userLimit: this.planOptions.length ? this.planOptions[0].userLimit : 100,
        storageLimitMb: this.planOptions.length ? this.planOptions[0].storageLimitMb : 10240,
        expireTime: null
      }
      this.open = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
    },
    handleEdit(row) {
      this.submitting = true
      getTenant(row.id)
        .then((response) => {
          this.editing = true
          this.form = {
            id: response.data.id,
            tenantName: response.data.tenantName,
            domain: response.data.domain || '',
            planCode: response.data.planCode || 'default',
            userLimit: response.data.userLimit,
            storageLimitMb: response.data.storageLimitMb,
            expireTime: response.data.expireTime || null
          }
          this.open = true
          this.$nextTick(() => this.$refs.form && this.$refs.form.clearValidate())
        })
        .finally(() => {
          this.submitting = false
        })
    },
    handleUsage(row) {
      getTenantUsage(row.id).then((response) => {
        this.usage = response.data
        this.usageOpen = true
      })
    },
    handleMembers(row) {
      this.selectedTenant = row
      this.memberOpen = true
    },
    handleArchive(row) {
      this.$confirm(`归档企业“${row.tenantName}”后将立即禁止登录，但不会删除业务数据。确认继续吗？`, '高风险操作', {
        type: 'warning',
        confirmButtonText: '确认归档'
      })
        .then(() => archiveTenant(row.id))
        .then(() => {
          this.msgSuccess('企业已归档，数据仍保留')
          this.getList()
        })
        .catch(() => {})
    },
    handleRestore(row) {
      this.$prompt(`请输入企业代码 ${row.tenantCode} 确认恢复。恢复后企业保持停用，需再次手动启用。`, '恢复归档企业', {
        confirmButtonText: '确认恢复',
        inputPattern: new RegExp(`^${row.tenantCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
        inputErrorMessage: '企业代码不匹配'
      })
        .then(({ value }) => restoreTenant(row.id, value))
        .then(() => {
          this.msgSuccess('企业已恢复为停用状态')
          this.getList()
        })
        .catch(() => {})
    },
    formatStorage(bytes) {
      if (!bytes) return '0 MB'
      const mb = bytes / 1024 / 1024
      return `${mb < 10 ? mb.toFixed(2) : mb.toFixed(0)} MB`
    },
    boundedPercent(value) {
      return Math.min(100, Math.max(0, Number(value) || 0))
    },
    submitForm() {
      this.$refs.form.validate((valid) => {
        if (!valid) return
        this.submitting = true
        const request = this.editing ? updateTenant : createTenant
        request(this.form)
          .then(() => {
            this.msgSuccess(this.editing ? '企业更新成功，成员需重新登录' : '企业创建成功')
            this.open = false
            this.getList()
          })
          .finally(() => {
            this.submitting = false
          })
      })
    },
    changeStatus(row) {
      const action = row.status === 0 ? '启用' : '停用'
      this.$confirm(`确认${action}企业“${row.tenantName}”吗？`, '提示', { type: 'warning' })
        .then(() => updateTenantStatus({ id: row.id, status: row.status }))
        .then(() => this.msgSuccess(`${action}成功，用户需重新登录`))
        .catch(() => {
          row.status = row.status === 0 ? 1 : 0
        })
    }
  }
}
</script>

<style scoped>
.danger-action {
  color: #f56c6c;
}
</style>
