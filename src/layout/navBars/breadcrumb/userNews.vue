<template>
  <div class="layout-navbars-breadcrumb-user-news">
    <el-tabs v-if="loading" :value="activeName">
      <el-tab-pane :label="$t('message.user.newTitle') + `(${anntMsgTotal})`" name="default">
        <div class="content-box">
          <template v-if="anntMsgList.length > 0">
            <el-scrollbar style="height: 240px">
              <div v-for="(v, k) in anntMsgList" :key="k" class="content-box-item" @click="onGoToClick">
                <div>{{ v.title }}</div>
                <div class="content-box-msg" />
                <div class="content-box-time">
                  {{ v.sendTime }}
                </div>
              </div>
            </el-scrollbar>
          </template>
          <div v-else class="content-box-empty">
            <div class="content-box-empty-margin">
              <i class="el-icon-s-promotion" />
              <div class="mt15">
                {{ $t('message.user.newDesc') }}
              </div>
            </div>
          </div>
        </div>
        <div v-if="anntMsgList.length > 0" class="foot-box" @click="onGoToClick">
          {{ $t('message.user.newGo') }}
        </div>
      </el-tab-pane>
      <el-tab-pane :label="$t('message.user.sysNoticeTitle') + `(${sysMsgTotal})`" name="sys">
        <div class="content-box">
          <template v-if="sysMsgTotal > 0">
            <el-scrollbar style="height: 240px">
              <div v-for="(v, k) in sysMsgList" :key="k" class="content-box-item" @click="onGoToClick">
                <div>{{ v.title }}</div>
                <!--              <div class="content-box-msg">-->
                <!--                {{ v.msgContent }}-->
                <!--              </div>-->
                <div class="content-box-time">
                  {{ v.sendTime }}
                </div>
              </div>
            </el-scrollbar>
          </template>
          <div v-else class="content-box-empty">
            <div class="content-box-empty-margin">
              <i class="el-icon-s-promotion" />
              <div class="mt15">
                {{ $t('message.user.newDesc') }}
              </div>
            </div>
          </div>
        </div>
        <div v-if="sysMsgTotal > 0" class="foot-box" @click="onGoToClick">
          {{ $t('message.user.newGo') }}
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { getMyAnnouncementNotice } from '@/api/system/announcement'

export default {
  name: 'LayoutBreadcrumbUserNews',
  data() {
    return {
      activeName: 'default',
      anntMsgList: [],
      sysMsgList: [],
      sysMsgTotal: 0,
      anntMsgTotal: 0,
      loading: false
    }
  },
  created() {
    this.getUserNews()
    this.bus.$on('sysMsgNotice', (res) => {
      this.getUserNews()
      try {
        const { title, msgContent } = res
        this.$notify({
          position: 'top-right',
          title: title,
          offset: 50,
          dangerouslyUseHTMLString: true,
          message: msgContent
        })
      } catch (e) {
        console.log(e)
      }
    })
  },
  methods: {
    // 全部已读点击
    onAllReadClick() {
      this.newsList = []
    },
    getUserNews() {
      getMyAnnouncementNotice().then((res) => {
        this.anntMsgList = res.data.anntMsgList
        this.sysMsgList = res.data.sysMsgList
        this.anntMsgTotal = res.data.anntMsgTotal
        this.sysMsgTotal = res.data.sysMsgTotal
        this.$emit('change', !!(this.sysMsgTotal || this.anntMsgTotal))
      })
    },
    // 前往通知中心点击
    onGoToClick() {
      this.$router.push({
        path: '/msg/myMsg'
      })
    }
  }
}
</script>

<style scoped lang="scss">
.layout-navbars-breadcrumb-user-news {
  .head-box {
    display: flex;
    border-bottom: 1px solid #ebeef5;
    box-sizing: border-box;
    color: #333333;
    justify-content: space-between;
    height: 35px;
    align-items: center;

    .head-box-btn {
      color: var(--color-primary);
      font-size: 13px;
      cursor: pointer;
      opacity: 0.8;

      &:hover {
        opacity: 1;
      }
    }
  }

  .content-box {
    font-size: 13px;

    .content-box-item {
      padding-top: 12px;
      cursor: pointer;

      &:last-of-type {
        padding-bottom: 12px;
      }

      .content-box-msg {
        color: #999999;
        margin-top: 5px;
        margin-bottom: 5px;
      }

      .content-box-time {
        color: #999999;
      }
    }

    .content-box-empty {
      height: 260px;
      display: flex;

      .content-box-empty-margin {
        margin: auto;
        text-align: center;

        i {
          font-size: 60px;
        }
      }
    }
  }

  .foot-box {
    height: 35px;
    color: var(--color-primary);
    font-size: 13px;
    cursor: pointer;
    opacity: 0.8;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid #ebeef5;

    &:hover {
      opacity: 1;
    }
  }

  ::v-deep(.el-empty__description p) {
    font-size: 13px;
  }
}
</style>
