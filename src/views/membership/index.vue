<template>
  <div class="membership-page" v-loading="loading">
    <div class="membership-heading">
      <div>
        <h2>账号与会员中心</h2>
        <p>账号身份、组织权限与付费权益分别管理。</p>
      </div>
      <el-button :disabled="loading" icon="el-icon-refresh" @click="load">刷新</el-button>
    </div>
    <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon />
    <template v-if="overview">
      <el-alert
        title="大版本本地验收中：购买、续费和退款入口尚未开放，不会在此页面发起收费。"
        type="warning"
        :closable="false"
        show-icon
      />
      <el-card class="membership-card">
        <div slot="header">普通成员账号</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="统一账号标识">{{ overview.accountId || '尚未初始化' }}</el-descriptions-item>
          <el-descriptions-item label="当前成员编号">{{ overview.memberId }}</el-descriptions-item>
          <el-descriptions-item label="当前组织">{{ overview.currentOrganization.name || '—' }}</el-descriptions-item>
          <el-descriptions-item label="授权规则">由角色和对象权限决定，购买会员不会获得管理权限。</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <el-row :gutter="20">
        <el-col v-for="section in sections" :key="section.key" :xs="24" :md="12">
          <el-card class="membership-card">
            <div slot="header">{{ section.title }}</div>
            <p class="scope-note">{{ section.note }}</p>
            <el-empty v-if="!rows(section.key).length" description="暂无生效的付费权益" :image-size="70" />
            <el-descriptions v-else :column="1" border>
              <el-descriptions-item v-for="row in rows(section.key)" :key="row.key" :label="row.label">{{
                row.value
              }}</el-descriptions-item>
            </el-descriptions>
            <el-table :data="history(section.key)" empty-text="暂无权益记录" size="small">
              <el-table-column prop="plan_code" label="套餐" />
              <el-table-column label="状态"
                ><template slot-scope="scope">{{ state(scope.row.state) }}</template></el-table-column
              >
              <el-table-column label="有效期至" min-width="165"
                ><template slot-scope="scope">{{ time(scope.row.valid_until_ms) }}</template></el-table-column
              >
            </el-table>
          </el-card>
        </el-col>
      </el-row>
      <el-card class="membership-card">
        <div slot="header">现有组织配置（非付款凭证）</div>
        <p>
          套餐标识：{{ overview.currentOrganization.planCode || '未设置' }}；人数上限：{{
            overview.currentOrganization.userLimit == null ? '未设置' : overview.currentOrganization.userLimit
          }}；存储上限：{{
            overview.currentOrganization.storageLimitMb == null
              ? '未设置'
              : overview.currentOrganization.storageLimitMb + ' MB'
          }}。
        </p>
        <p class="scope-note">
          这些是现有租户配置，不能当作已购买企业套餐。旧登录入口暂作为账号迁移适配器，不会自动合并同名账号。
        </p>
      </el-card>
    </template>
  </div>
</template>
<script>
import { initializeMembership } from '@/api/membership'
import { capabilityRows, membershipState, membershipTime } from '@/utils/membership-view'
export default {
  name: 'MembershipCenter',
  data() {
    return {
      loading: false,
      error: '',
      overview: null,
      alive: true,
      sections: [
        { key: 'personal', title: '个人付费会员', note: '权益归个人账号，不自动增加当前组织的共享配额。' },
        { key: 'enterprise', title: '企业租户套餐', note: '权益归当前组织，不随成员带到其他组织。' }
      ]
    }
  },
  created() {
    this.load()
  },
  beforeDestroy() {
    this.alive = false
  },
  methods: {
    async load() {
      if (this.loading) return
      this.loading = true
      this.error = ''
      try {
        const response = await initializeMembership()
        if (this.alive) {
          if (
            !response.data ||
            !response.data.personal ||
            !response.data.enterprise ||
            !response.data.currentOrganization
          )
            throw new Error('会员信息响应无效')
          this.overview = response.data
        }
      } catch (error) {
        if (this.alive) {
          this.overview = null
          this.error =
            (error.response && error.response.data && error.response.data.msg) ||
            error.message ||
            '加载失败，请点击刷新重试'
        }
      } finally {
        if (this.alive) this.loading = false
      }
    },
    rows(key) {
      return capabilityRows(this.overview && this.overview[key] && this.overview[key].capabilities)
    },
    history(key) {
      const value = this.overview && this.overview[key] && this.overview[key].history
      return Array.isArray(value) ? value : []
    },
    state: membershipState,
    time: membershipTime
  }
}
</script>
<style scoped>
.membership-page {
  padding: 20px;
}
.membership-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
}
.membership-heading h2 {
  margin-bottom: 8px;
}
.membership-card {
  margin-top: 20px;
}
.scope-note,
.membership-heading p {
  color: #606266;
  line-height: 1.8;
}
</style>
