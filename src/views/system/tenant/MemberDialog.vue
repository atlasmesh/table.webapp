<template>
  <el-dialog
    :visible="value"
    :title="`企业成员 · ${tenant ? tenant.tenantName : ''}`"
    width="min(1040px, 94vw)"
    append-to-body
    :close-on-click-modal="false"
    @close="close"
  >
    <el-alert
      :title="`当前企业：${tenant ? tenant.tenantName : '-'}（${tenant ? tenant.tenantCode : '-'}）`"
      description="成员只能使用本企业内的部门、岗位和角色；企业主管理员需通过专用入口维护。"
      type="info"
      :closable="false"
      show-icon
      class="member-alert"
    />

    <div class="member-toolbar">
      <el-input
        v-model="query.userName"
        clearable
        size="small"
        prefix-icon="el-icon-search"
        placeholder="登录账号"
        @keyup.enter.native="loadMembers"
      />
      <el-button size="small" @click="loadMembers">查询</el-button>
      <el-button type="primary" size="small" icon="el-icon-plus" :disabled="!canMutate" @click="openCreate">
        新建成员
      </el-button>
    </div>

    <el-table v-loading="loading" :data="members" size="small">
      <el-table-column prop="userName" label="账号" min-width="120" />
      <el-table-column prop="nickName" label="姓名" min-width="110" />
      <el-table-column label="部门" min-width="130">
        <template slot-scope="scope">{{ scope.row.dept ? scope.row.dept.deptName : '-' }}</template>
      </el-table-column>
      <el-table-column prop="phonenumber" label="手机号码" width="125" />
      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.status"
            active-value="0"
            inactive-value="1"
            :disabled="isPrimaryAdmin(scope.row) || !canMutate"
            @change="changeStatus(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template slot-scope="scope">
          <el-tag v-if="isPrimaryAdmin(scope.row)" size="mini">主管理员</el-tag>
          <template v-else>
            <el-button type="text" size="mini" :disabled="!canMutate" @click="openEdit(scope.row)">编辑</el-button>
            <el-button type="text" size="mini" :disabled="!canMutate" @click="remove(scope.row)">删除</el-button>
          </template>
          <el-button type="text" size="mini" :disabled="!canMutate" @click="resetPassword(scope.row)"
            >重置密码</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="query.current"
      :limit.sync="query.size"
      @pagination="loadMembers"
    />

    <el-dialog
      :title="editing ? '编辑企业成员' : '新建企业成员'"
      :visible.sync="formOpen"
      width="640px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form ref="memberForm" :model="form" :rules="rules" label-width="92px">
        <el-form-item label="所属企业">
          <el-input :value="tenant ? `${tenant.tenantName}（${tenant.tenantCode}）` : ''" disabled />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="成员姓名" prop="nickName">
              <el-input v-model="form.nickName" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="归属部门" prop="deptId">
              <treeselect v-model="form.deptId" :options="departments" placeholder="请选择部门" @input="deptChanged" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="!editing" :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="登录账号" prop="userName"
              ><el-input v-model="form.userName" maxlength="30"
            /></el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="登录密码" prop="password">
              <el-input v-model="form.password" type="password" show-password autocomplete="new-password" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="手机号码" prop="phonenumber"
              ><el-input v-model="form.phonenumber" maxlength="11"
            /></el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="邮箱" prop="email"><el-input v-model="form.email" maxlength="50" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="岗位">
              <el-select v-model="form.postIds" multiple style="width: 100%" placeholder="请先选择部门">
                <el-option v-for="post in posts" :key="post.id" :label="post.postShowName" :value="post.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="角色">
              <el-select v-model="form.roleIds" multiple style="width: 100%" placeholder="请选择角色">
                <el-option
                  v-for="role in roles"
                  :key="role.id"
                  :label="role.roleName"
                  :value="role.id"
                  :disabled="role.status === '1'"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="formOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">确定</el-button>
      </div>
    </el-dialog>
  </el-dialog>
</template>

<script>
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import {
  createTenantMember,
  deleteTenantMember,
  getTenantDepartmentPosts,
  getTenantMember,
  getTenantMemberOptions,
  listTenantMembers,
  resetTenantMemberPassword,
  updateTenantMember,
  updateTenantMemberStatus
} from '@/api/system/tenant'
import { getPasswordPolicy, getPasswordPolicyError } from '@/utils/password-policy'

export default {
  name: 'EnterpriseMemberDialog',
  components: { Treeselect },
  props: {
    value: { type: Boolean, default: false },
    tenant: { type: Object, default: null }
  },
  data() {
    const validatePassword = (rule, value, callback) => {
      const error = getPasswordPolicyError(value, '1')
      error ? callback(new Error(error)) : callback()
    }
    return {
      loading: false,
      saving: false,
      formOpen: false,
      editing: false,
      members: [],
      total: 0,
      departments: [],
      roles: [],
      posts: [],
      query: { current: 1, size: 10, userName: '' },
      form: {},
      passwordPolicy: getPasswordPolicy('1'),
      rules: {
        nickName: [{ required: true, message: '请输入成员姓名', trigger: 'blur' }],
        deptId: [{ required: true, message: '请选择归属部门', trigger: 'change' }],
        userName: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
        password: [
          { required: true, message: '请输入登录密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' }
        ],
        email: [{ type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }]
      }
    }
  },
  computed: {
    canMutate() {
      return this.tenant && this.tenant.status !== 2
    }
  },
  watch: {
    value(open) {
      if (open && this.tenant) this.initialize()
    }
  },
  methods: {
    close() {
      this.formOpen = false
      this.$emit('input', false)
    },
    initialize() {
      this.query = { current: 1, size: 10, userName: '' }
      this.loadOptions()
      this.loadMembers()
    },
    loadMembers() {
      if (!this.tenant) return
      this.loading = true
      listTenantMembers(this.tenant.id, this.query)
        .then(({ data }) => {
          this.members = data.records || []
          this.total = data.total || 0
        })
        .finally(() => {
          this.loading = false
        })
    },
    loadOptions() {
      return getTenantMemberOptions(this.tenant.id).then(({ data }) => {
        this.departments = data.departments || []
        this.roles = data.roles || []
      })
    },
    emptyForm() {
      return {
        id: undefined,
        deptId: undefined,
        userName: '',
        nickName: '',
        password: '',
        phonenumber: '',
        email: '',
        sex: '2',
        status: '0',
        roleIds: [],
        postIds: []
      }
    },
    openCreate() {
      this.editing = false
      this.form = this.emptyForm()
      this.posts = []
      this.formOpen = true
      this.$nextTick(() => this.$refs.memberForm && this.$refs.memberForm.clearValidate())
    },
    openEdit(row) {
      this.editing = true
      this.saving = true
      Promise.all([getTenantMember(this.tenant.id, row.id), this.loadOptions()])
        .then(async ([response]) => {
          const user = response.data.user
          this.form = Object.assign(this.emptyForm(), user, {
            password: '',
            roleIds: response.data.roleIds || [],
            postIds: response.data.postIds || []
          })
          await this.loadPosts(user.deptId, false)
          this.formOpen = true
          this.$nextTick(() => this.$refs.memberForm && this.$refs.memberForm.clearValidate())
        })
        .finally(() => {
          this.saving = false
        })
    },
    deptChanged(deptId) {
      this.form.postIds = []
      this.loadPosts(deptId, false)
    },
    loadPosts(deptId, clear = true) {
      if (clear) this.form.postIds = []
      if (!deptId) {
        this.posts = []
        return Promise.resolve()
      }
      return getTenantDepartmentPosts(this.tenant.id, deptId).then(({ data }) => {
        this.posts = data || []
      })
    },
    save() {
      this.$refs.memberForm.validate((valid) => {
        if (!valid || this.saving) return
        this.saving = true
        const request = this.editing
          ? updateTenantMember(this.tenant.id, this.form.id, this.form)
          : createTenantMember(this.tenant.id, this.form)
        request
          .then(() => {
            this.msgSuccess(this.editing ? '成员更新成功' : '成员创建成功')
            this.formOpen = false
            this.loadMembers()
          })
          .finally(() => {
            this.saving = false
          })
      })
    },
    isPrimaryAdmin(row) {
      return this.tenant && String(row.id) === String(this.tenant.adminUserId)
    },
    changeStatus(row) {
      updateTenantMemberStatus(this.tenant.id, row.id, Number(row.status))
        .then(() => this.msgSuccess('成员状态已更新'))
        .catch(() => {
          row.status = row.status === '0' ? '1' : '0'
        })
    },
    resetPassword(row) {
      this.$prompt(`请输入成员“${row.userName}”的新密码`, '重置密码', {
        closeOnClickModal: false,
        inputType: 'password',
        inputPattern: this.passwordPolicy.pattern,
        inputErrorMessage: this.passwordPolicy.message
      })
        .then(({ value }) => resetTenantMemberPassword(this.tenant.id, row.id, value))
        .then(() => this.msgSuccess('密码重置成功'))
        .catch(() => {})
    },
    remove(row) {
      this.$confirm(`删除成员“${row.userName}”后不可恢复，确认继续吗？`, '高风险操作', { type: 'warning' })
        .then(() => deleteTenantMember(this.tenant.id, row.id))
        .then(() => {
          this.msgSuccess('成员已删除')
          this.loadMembers()
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.member-alert {
  margin-bottom: 16px;
}
.member-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.member-toolbar .el-input {
  width: 240px;
}
@media (max-width: 767px) {
  .member-toolbar {
    flex-wrap: wrap;
  }
  .member-toolbar .el-input {
    width: 100%;
  }
}
</style>
