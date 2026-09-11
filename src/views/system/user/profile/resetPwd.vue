<template>
  <el-form ref="form" :model="user" :rules="rules" label-width="80px">
    <el-form-item label="旧密码" prop="oldPassword">
      <el-input v-model="user.oldPassword" placeholder="请输入旧密码" type="password" />
    </el-form-item>
    <el-form-item label="新密码" prop="newPassword">
      <el-input
        v-model="user.newPassword"
        :maxlength="passwordPolicy.maxLength"
        placeholder="请输入新密码"
        show-password
        type="password"
      />
      <div class="password-policy-hint">{{ passwordPolicy.message }}</div>
    </el-form-item>
    <el-form-item label="确认密码" prop="confirmPassword">
      <el-input
        v-model="user.confirmPassword"
        :maxlength="passwordPolicy.maxLength"
        placeholder="请确认密码"
        show-password
        type="password"
      />
    </el-form-item>
    <el-form-item>
      <el-button :loading="submitting" size="mini" type="primary" @click="submit"> 保存 </el-button>
      <el-button size="mini" type="danger" @click="close"> 关闭 </el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { updateUserPwd } from '@/api/system/user'
import { encrypt } from '@/utils/jsencrypt'
import { getPasswordPolicy, getPasswordPolicyError } from '@/utils/password-policy'

export default {
  data() {
    const equalToPassword = (rule, value, callback) => {
      if (this.user.newPassword !== value) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    const validatePassword = (rule, value, callback) => {
      const message = getPasswordPolicyError(value, this.passwordLevel)
      message ? callback(new Error(message)) : callback()
    }
    return {
      passwordLevel: '1',
      submitting: false,
      user: {
        oldPassword: undefined,
        newPassword: undefined,
        confirmPassword: undefined
      },
      // 表单校验
      rules: {
        oldPassword: [{ required: true, message: '旧密码不能为空', trigger: 'blur' }],
        newPassword: [
          { required: true, message: '新密码不能为空', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '确认密码不能为空', trigger: 'blur' },
          { required: true, validator: equalToPassword, trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    passwordPolicy() {
      return getPasswordPolicy(this.passwordLevel)
    }
  },
  created() {
    this.getConfigValue('sys.user.password.level')
      .then((response) => {
        this.passwordLevel = ['1', '2', '3'].includes(String(response.data)) ? String(response.data) : '1'
      })
      .catch(() => {})
  },
  methods: {
    submit() {
      this.$refs['form'].validate((valid) => {
        if (!valid || this.submitting) return

        this.submitting = true
        updateUserPwd(encrypt(this.user.oldPassword), encrypt(this.user.newPassword))
          .then(() => {
            this.msgSuccess('修改成功')
          })
          .catch(() => {})
          .finally(() => {
            this.submitting = false
          })
      })
    },
    close() {
      this.$store.dispatch('tagsView/delView', this.$route)
      this.$router.push({ path: '/index' })
    }
  }
}
</script>

<style lang="scss" scoped>
.password-policy-hint {
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}
</style>
