<template>
  <div class="layout-navbars-breadcrumb-user" :style="{ flex: layoutUserFlexNum }">
    <el-dropdown
      class="user-control user-control--density"
      :show-timeout="70"
      :hide-timeout="50"
      trigger="click"
      @command="onComponentSizeChange"
    >
      <div class="layout-navbars-breadcrumb-user-icon">
        <i class="iconfont icon-ziti" :title="$t('message.user.title0')" />
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="" :disabled="disabledSize === ''">
            {{ $t('message.user.dropdownDefault') }}
          </el-dropdown-item>
          <el-dropdown-item command="medium" :disabled="disabledSize === 'medium'">
            {{ $t('message.user.dropdownMedium') }}
          </el-dropdown-item>
          <el-dropdown-item command="small" :disabled="disabledSize === 'small'">
            {{ $t('message.user.dropdownSmall') }}
          </el-dropdown-item>
          <el-dropdown-item command="mini" :disabled="disabledSize === 'mini'">
            {{ $t('message.user.dropdownMini') }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <el-dropdown
      class="user-control user-control--language"
      :show-timeout="70"
      :hide-timeout="50"
      trigger="click"
      @command="onLanguageChange"
    >
      <div class="layout-navbars-breadcrumb-user-icon">
        <i
          class="iconfont"
          :class="disabledI18n === 'en' ? 'icon-fuhao-yingwen' : 'icon-fuhao-zhongwen'"
          :title="$t('message.user.title1')"
        />
      </div>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item command="zh-cn" :disabled="disabledI18n === 'zh-cn'"> 简体中文 </el-dropdown-item>
        <el-dropdown-item command="en" :disabled="disabledI18n === 'en'"> English </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
    <div class="layout-navbars-breadcrumb-user-icon user-control user-control--search" @click="onSearchClick">
      <i class="el-icon-search" :title="$t('message.user.title2')" />
    </div>
    <div class="layout-navbars-breadcrumb-user-icon user-control user-control--settings" @click="onLayoutSetingClick">
      <i class="icon-skin iconfont" :title="$t('message.user.title3')" />
    </div>
    <div class="layout-navbars-breadcrumb-user-icon user-control user-control--notifications">
      <el-popover
        v-model="isShowUserNewsPopover"
        placement="bottom"
        trigger="click"
        :width="300"
        popper-class="el-popover-pupop-user-news"
        @show="
          () => {
            this.$refs.userNewsPopover.loading = true
          }
        "
      >
        <el-badge slot="reference" :is-dot="isDotUserNews" @click.stop="isShowUserNewsPopover = !isShowUserNewsPopover">
          <i class="el-icon-bell" :title="$t('message.user.title4')" />
        </el-badge>
        <transition name="el-zoom-in-top">
          <UserNews
            v-show="isShowUserNewsPopover"
            ref="userNewsPopover"
            @change="
              (val) => {
                isDotUserNews = val
              }
            "
          />
        </transition>
      </el-popover>
    </div>
    <div
      class="layout-navbars-breadcrumb-user-icon user-control user-control--fullscreen mr10"
      @click="onScreenfullClick"
    >
      <i
        class="iconfont"
        :title="isScreenfull ? $t('message.user.title6') : $t('message.user.title5')"
        :class="!isScreenfull ? 'icon-fullscreen' : 'icon-tuichuquanping'"
      />
    </div>
    <el-dropdown
      class="user-control user-control--account"
      :show-timeout="70"
      :hide-timeout="50"
      @command="onDropdownCommand"
    >
      <span class="layout-navbars-breadcrumb-user-link">
        <img :src="getUserInfos.avatar" class="layout-navbars-breadcrumb-user-link-photo mr5" />
        <span class="user-account-name">{{ getUserInfos.nickName || getUserInfos.name }}</span>
        <i class="el-icon-arrow-down el-icon--right" />
      </span>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item command="/user/profile">
          {{ $t('message.user.dropdownPerson') }}
        </el-dropdown-item>
        <el-dropdown-item command="/membership">账号与会员</el-dropdown-item>
        <el-dropdown-item divided command="logOut">
          {{ $t('message.user.dropdownLogout') }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
    <Search ref="searchRef" />
  </div>
</template>

<script>
import screenfull from 'screenfull'
import { resetRouter } from '@/router/index.js'
import { Local, Session } from '@/utils/storage.js'
import UserNews from '@/layout/navBars/breadcrumb/userNews.vue'
import Search from '@/layout/navBars/breadcrumb/search.vue'

export default {
  name: 'LayoutBreadcrumbUser',
  components: { UserNews, Search },
  data() {
    return {
      isScreenfull: false,
      isShowUserNewsPopover: false,
      isDotUserNews: false,
      disabledI18n: 'zh-cn',
      disabledSize: ''
    }
  },
  computed: {
    // 获取用户信息
    getUserInfos() {
      return this.$store.state.user
    },
    // 设置弹性盒子布局 flex
    layoutUserFlexNum() {
      let { layout, isClassicSplitMenu } = this.$store.state.themeConfig.themeConfig
      let num = ''
      if (layout === 'defaults' || (layout === 'classic' && !isClassicSplitMenu) || layout === 'columns') num = 1
      else num = null
      return num
    }
  },
  mounted() {
    if (Local.get('themeConfigPrev')) {
      this.initI18n()
      this.initComponentSize()
    }
    console.log(this.getUserInfos)
  },
  methods: {
    // 搜索点击
    onSearchClick() {
      this.$refs.searchRef.openSearch()
    },
    // 布局配置点击
    onLayoutSetingClick() {
      this.bus.$emit('openSetingsDrawer')
    },
    // 全屏点击
    onScreenfullClick() {
      if (!screenfull.isEnabled) {
        this.$message.warning('暂不不支持全屏')
        return false
      }
      screenfull.toggle()
      screenfull.on('change', () => {
        if (screenfull.isFullscreen) this.isScreenfull = true
        else this.isScreenfull = false
      })
    },
    // 组件大小改变
    onComponentSizeChange(size) {
      Local.remove('themeConfigPrev')
      this.$store.state.themeConfig.themeConfig.globalComponentSize = size
      Local.set('themeConfigPrev', this.$store.state.themeConfig.themeConfig)
      this.$ELEMENT.size = size
      this.initComponentSize()
      window.location.reload()
    },
    // 语言切换
    onLanguageChange(lang) {
      Local.remove('themeConfigPrev')
      this.$store.state.themeConfig.themeConfig.globalI18n = lang
      Local.set('themeConfigPrev', this.$store.state.themeConfig.themeConfig)
      this.$i18n.locale = lang
      this.initI18n()
    },
    // 初始化言语国际化
    initI18n() {
      switch (Local.get('themeConfigPrev').globalI18n) {
        case 'zh-cn':
          this.disabledI18n = 'zh-cn'
          break
        case 'en':
          this.disabledI18n = 'en'
          break
        case 'zh-tw':
          this.disabledI18n = 'zh-tw'
          break
      }
    },
    // 初始化全局组件大小
    initComponentSize() {
      switch (Local.get('themeConfigPrev').globalComponentSize) {
        case '':
          this.disabledSize = ''
          break
        case 'medium':
          this.disabledSize = 'medium'
          break
        case 'small':
          this.disabledSize = 'small'
          break
        case 'mini':
          this.disabledSize = 'mini'
          break
      }
    },
    // `dropdown 下拉菜单` 当前项点击
    onDropdownCommand(path) {
      if (path === 'logOut') {
        setTimeout(() => {
          this.$msgbox({
            closeOnClickModal: false,
            closeOnPressEscape: false,
            title: this.$t('message.user.logOutTitle'),
            message: this.$t('message.user.logOutMessage'),
            showCancelButton: true,
            confirmButtonText: this.$t('message.user.logOutConfirm'),
            cancelButtonText: this.$t('message.user.logOutCancel'),
            beforeClose: (action, instance, done) => {
              if (action === 'confirm') {
                instance.confirmButtonLoading = true
                instance.confirmButtonText = this.$t('message.user.logOutExit')
                setTimeout(() => {
                  done()
                  setTimeout(() => {
                    instance.confirmButtonLoading = false
                  }, 300)
                }, 700)
              } else {
                done()
              }
            }
          })
            .then(() => {
              Session.clear() // 清除缓存/token等
              this.$store.dispatch('routesList/setRoutesList', []) // 清空 vuex 路由列表缓存
              this.$store.dispatch('LogOut')
              resetRouter() // 删除/重置路由
              this.$router.push('/login')
              setTimeout(() => {
                this.$message.success(this.$t('message.user.logOutSuccess'))
              }, 300)
            })
            .catch(() => {})
        }, 150)
      } else {
        this.$router.push(path)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.layout-navbars-breadcrumb-user {
  display: flex;
  align-items: center;
  justify-content: flex-end;

  &-link {
    height: 100%;
    display: flex;
    align-items: center;
    white-space: nowrap;

    &-photo {
      width: 25px;
      height: 25px;
      object-fit: cover;
      border-radius: 100%;
    }
  }

  &-icon {
    padding: 0 10px;
    cursor: pointer;
    color: var(--bg-topBarColor);
    height: 50px;
    line-height: 50px;
    display: flex;
    align-items: center;

    &:hover {
      background: rgba(0, 0, 0, 0.04);

      i {
        display: inline-block;
        animation: logoAnimation 0.3s ease-in-out;
      }
    }
  }

  & ::v-deep .el-dropdown {
    color: var(--bg-topBarColor);
  }

  & ::v-deep .el-badge {
    height: 40px;
    line-height: 40px;
    display: flex;
    align-items: center;
  }

  & ::v-deep .el-badge__content.is-fixed {
    top: 12px;
  }
}
</style>
