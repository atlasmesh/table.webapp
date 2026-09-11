<template>
  <div class="login" :style="getWrapStyle">
    <div class="login-weaper">
      <div class="login-right">
        <div class="login-main">
          <h4 class="login-title">
            {{ getThemeConfig.globalTitle }}
          </h4>
          <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form">
            <el-form-item prop="tenantCode">
              <el-input
                v-model.trim="loginForm.tenantCode"
                auto-complete="organization"
                placeholder="企业代码（平台管理员可留空）"
                prefix-icon="el-icon-office-building"
                size="medium"
                type="text"
              />
            </el-form-item>
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                auto-complete="off"
                :placeholder="$t('message.login.placeholderName')"
                prefix-icon="el-icon-user"
                size="medium"
                type="text"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                show-password
                auto-complete="off"
                :placeholder="$t('message.login.placeholderPwd')"
                prefix-icon="el-icon-lock"
                size="medium"
                type="password"
                @keyup.enter.native="handleLogin"
              />
            </el-form-item>
            <el-row type="flex" justify="center" align="middle" class="mb8">
              <el-col :span="20">
                <el-checkbox v-model="loginForm.rememberMe">
                  {{ $t('message.login.rememberPwdText') }}
                </el-checkbox>
              </el-col>
              <el-col :span="12">
                <el-button v-if="openRegister" type="text" style="float: right" @click="$router.push('/register')">
                  新用户? 注册
                </el-button>
              </el-col>
            </el-row>
            <el-form-item style="width: 100%">
              <el-button
                :loading="loading"
                class="login-submit"
                size="medium"
                style="width: 100%"
                type="primary"
                @click.native.prevent="handleLogin"
              >
                <span v-if="!loading">{{ $t('message.login.loginBtnText') }}</span>
                <span v-else>登 录 中...</span>
              </el-button>
            </el-form-item>
          </el-form>
          <!--  其他登录-->
          <div class="other-login-wrap">
            <img
              src="~@/assets/icons/wechatOpen.svg"
              alt="微信登录"
              class="cursor-pointer login-icon"
              @click="handleToOtherLogin('wechatOpen')"
              v-if="
                globalConfigInfo &&
                globalConfigInfo.thirdPartyLoginTypeList &&
                globalConfigInfo.thirdPartyLoginTypeList.includes('wechatOpen')
              "
            />
            <img
              src="~@/assets/icons/wechatEnterprise.svg"
              alt="企微 "
              class="cursor-pointer login-icon"
              @click="handleToOtherLogin('wechatEnterprise')"
              v-if="
                globalConfigInfo &&
                globalConfigInfo.thirdPartyLoginTypeList &&
                globalConfigInfo.thirdPartyLoginTypeList.includes('wechatEnterprise')
              "
            />
          </div>
        </div>
      </div>
    </div>
    <!--  底部  -->
    <div class="el-login-footer">
      <div v-html="getThemeConfig.copyright" />
    </div>
  </div>
</template>

<script>
import Cookies from 'js-cookie'
import { encrypt } from '@/utils/jsencrypt'
import { Session } from '@/utils/storage'
import { getAuthorizeUrl } from '@/api/system/userauth'
import { getSystemInfoConfig } from '@/api/system/config'

export default {
  name: 'Login',
  data() {
    return {
      cookiePassword: '',
      loginForm: {
        tenantCode: '',
        username: '',
        password: '',
        rememberMe: false,
        uuid: ''
      },
      loginRules: {
        tenantCode: [
          {
            pattern: /^$|^[a-z0-9][a-z0-9-]{1,62}$/,
            message: '企业代码仅支持小写字母、数字和短横线，长度 2-63',
            trigger: 'blur'
          }
        ],
        username: [{ required: true, trigger: 'blur', message: ' ' }],
        password: [{ required: true, trigger: 'blur', message: ' ' }]
      },
      loading: false,
      redirect: undefined,
      openRegister: false,
      globalConfigInfo: null
    }
  },
  computed: {
    // 获取布局配置信息
    getThemeConfig() {
      return this.$store.state.themeConfig.themeConfig
    },
    getWrapStyle() {
      // 配置了才使用配置的 否则使用css中默认的背景图
      const backgroundImage = this.getThemeConfig.backgroundImage
      if (backgroundImage) {
        return { backgroundImage: `url(${this.getThemeConfig.backgroundImage})` }
      }
      return {}
    }
  },
  watch: {
    $route: {
      handler: function (route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    }
  },
  created() {
    this.getCookie()
    // 开启注册
    this.getConfigValue('sys.account.register').then((res) => {
      if (res.data && 'Y' === res.data) {
        this.openRegister = true
      }
      // 系统配置
      this.$nextTick(() => {
        this.globalConfigInfo = Session.get('globalConfigInfo')
        // 没有的话掉接口拿
        if (!this.globalConfigInfo) {
          getSystemInfoConfig().then((res) => {
            this.globalConfigInfo = JSON.parse(res.data)
            Session.set('globalConfigInfo', JSON.parse(res.data))
          })
        }
      })
    })
  },
  methods: {
    getCookie() {
      const username = Cookies.get('username')
      const tenantCode = localStorage.getItem('TENANT_CODE') || ''
      Cookies.remove('password')
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        tenantCode,
        username: username === undefined ? this.loginForm.username : username,
        password: '',
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
      }
    },
    handleToOtherLogin(type) {
      getAuthorizeUrl(type).then((res) => {
        location.href = res.data
      })
    },
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true
          const tenantCode = (this.loginForm.tenantCode || '').trim().toLowerCase()
          this.loginForm.tenantCode = tenantCode
          if (tenantCode) {
            localStorage.setItem('TENANT_CODE', tenantCode)
          } else {
            localStorage.removeItem('TENANT_CODE')
          }
          if (this.loginForm.rememberMe) {
            Cookies.set('username', this.loginForm.username, { expires: 30 })
            Cookies.remove('password')
            Cookies.set('rememberMe', this.loginForm.rememberMe, { expires: 30 })
          } else {
            Cookies.remove('username')
            Cookies.remove('password')
            Cookies.remove('rememberMe')
          }
          this.$store
            .dispatch('Login', { ...this.loginForm, password: encrypt(this.loginForm.password) })
            .then(() => {
              this.$router.push({ path: this.redirect || '/' }).catch(() => {})
            })
            .catch(() => {
              this.loading = false
            })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.login {
  height: 100%;
  width: 100%;
  overflow: hidden;
  display: flex;
  position: relative;
  background-repeat: no-repeat;
  background-image: url('~@/assets/images/bg-login3.jpg');
  background-size: cover;

  .el-login-footer {
    position: fixed;
    bottom: 20px;
    width: 100%;
    text-align: center;
    color: #fff;
    font-size: 12px;
    letter-spacing: 1px;
  }

  .login-weaper {
    margin: auto;
    height: 500px;
    display: flex;
    box-sizing: border-box;
    position: relative;
    z-index: 1;
    border: none;
    opacity: 0.9;
    border-radius: 20px;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

    .login-right {
      width: 491px;
      padding: 20px;
      position: relative;
      align-items: center;
      display: flex;
      background-color: rgba(255, 255, 255, 1);
      border-radius: 20px;

      .login-main {
        margin: 0 auto;
        width: 70%;

        .login-title {
          color: #333;
          margin-bottom: 40px;
          font-size: 30px;
          text-align: center;
          letter-spacing: 4px;
          font-weight: bold;
        }

        .login-form {
          margin: 10px 0;

          i {
            color: #333;
          }

          .el-form-item {
            margin-bottom: 20px !important;

            .login-submit {
              width: 100%;
              height: 45px;
              border-color: #001529ff;
              background-color: #001529ff;
              letter-spacing: 2px;
              font-weight: 300;
            }
          }
        }

        .login-menu {
          margin-top: 30px;
          width: 100%;
          text-align: left;

          a {
            color: #999;
            font-size: 12px;
            margin: 0 8px;
            text-decoration: none;

            &:hover {
              color: #1e9fff;
              text-decoration: underline;
            }
          }
        }
      }
    }
  }
}

.other-login-wrap {
  float: right;

  .login-icon {
    margin: 2px;
  }
}

@media screen and (max-width: 500px) {
  .login-weaper {
    height: 100% !important;
    width: 100% !important;
    opacity: 0.9;
  }
  .login-left {
    display: none !important;
  }
  .login-right {
    border-radius: 0px !important;
    padding: 0px !important;
    width: 100% !important;
    background-color: rgba(255, 255, 255, 1) !important;
  }
  .login-main {
    margin: 0 auto !important;
    width: 70% !important;
  }
}
</style>
