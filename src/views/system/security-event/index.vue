<template>
  <div class="app-container security-audit-page">
    <el-row :gutter="16" class="summary-row">
      <el-col v-for="item in summaryCards" :key="item.key" :xs="12" :sm="6">
        <el-card shadow="never" class="summary-card">
          <div class="summary-label">{{ item.label }}</div>
          <div :class="['summary-value', item.className]">{{ summary[item.key] || 0 }}</div>
          <div class="summary-tip">最近 24 小时</div>
        </el-card>
      </el-col>
    </el-row>

    <el-form v-show="showSearch" ref="queryForm" :inline="true" :model="queryParams" label-width="76px">
      <el-form-item label="事件类型" prop="eventType">
        <el-select v-model="queryParams.eventType" clearable filterable placeholder="全部事件" size="small">
          <el-option v-for="item in eventTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="风险等级" prop="severity">
        <el-select v-model="queryParams.severity" clearable placeholder="全部等级" size="small">
          <el-option label="高" value="HIGH" />
          <el-option label="中" value="MEDIUM" />
          <el-option label="低" value="LOW" />
          <el-option label="信息" value="INFO" />
        </el-select>
      </el-form-item>
      <el-form-item label="客户端 IP" prop="clientIp">
        <el-input
          v-model="queryParams.clientIp"
          clearable
          placeholder="IP 地址"
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="请求路径" prop="requestPath">
        <el-input
          v-model="queryParams.requestPath"
          clearable
          placeholder="路径关键字"
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="HTTP 状态" prop="httpStatus">
        <el-input-number v-model="queryParams.httpStatus" :controls="false" :max="599" :min="100" size="small" />
      </el-form-item>
      <el-form-item label="请求编号" prop="requestId">
        <el-input
          v-model="queryParams.requestId"
          clearable
          placeholder="Request ID"
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="发生时间">
        <el-date-picker
          v-model="dateRange"
          end-placeholder="结束时间"
          range-separator="至"
          size="small"
          start-placeholder="开始时间"
          type="datetimerange"
          value-format="yyyy-MM-dd HH:mm:ss"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" size="mini" type="primary" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <right-toolbar :show-search.sync="showSearch" @queryTable="refresh" />
    </el-row>

    <el-table v-loading="loading" :data="events" @row-dblclick="handleView">
      <el-table-column align="center" label="时间" prop="eventTime" width="170" />
      <el-table-column align="center" label="等级" prop="severity" width="80">
        <template slot-scope="scope">
          <el-tag :type="severityTag(scope.row.severity)" effect="dark" size="mini">
            {{ severityLabel(scope.row.severity) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :show-overflow-tooltip="true" label="事件" min-width="150" prop="eventType">
        <template slot-scope="scope">{{ eventTypeLabel(scope.row.eventType) }}</template>
      </el-table-column>
      <el-table-column align="center" label="结果" prop="outcome" width="90" />
      <el-table-column :show-overflow-tooltip="true" label="客户端 IP" prop="clientIp" width="140" />
      <el-table-column align="center" label="方法" prop="requestMethod" width="80" />
      <el-table-column :show-overflow-tooltip="true" label="请求路径" min-width="220" prop="requestPath" />
      <el-table-column align="center" label="状态码" prop="httpStatus" width="80" />
      <el-table-column :show-overflow-tooltip="true" label="原因代码" min-width="170" prop="reasonCode" />
      <el-table-column align="center" fixed="right" label="操作" width="80">
        <template slot-scope="scope">
          <el-button icon="el-icon-view" size="mini" type="text" @click="handleView(scope.row)">详细</el-button>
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

    <el-dialog :visible.sync="detailOpen" append-to-body title="安全事件详情" width="760px">
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="事件时间">{{ detail.eventTime }}</el-descriptions-item>
        <el-descriptions-item label="风险等级">{{ severityLabel(detail.severity) }}</el-descriptions-item>
        <el-descriptions-item label="事件类型">{{ eventTypeLabel(detail.eventType) }}</el-descriptions-item>
        <el-descriptions-item label="结果 / 状态码"
          >{{ detail.outcome || '-' }} / {{ detail.httpStatus || '-' }}</el-descriptions-item
        >
        <el-descriptions-item label="客户端 IP">{{ detail.clientIp || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户编号">{{ detail.userId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求方法">{{ detail.requestMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="原因代码">{{ detail.reasonCode || '-' }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="请求路径">{{ detail.requestPath || '-' }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="请求编号">{{ detail.requestId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="CF-Ray">{{ detail.cfRay || '-' }}</el-descriptions-item>
        <el-descriptions-item label="账号摘要">{{ shortHash(detail.subjectHash) }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="User-Agent">{{ detail.userAgent || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer">
        <el-button @click="detailOpen = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getSecurityEventSummary, listSecurityEvents } from '@/api/system/securityEvent'

export default {
  name: 'SecurityEvent',
  data() {
    return {
      loading: false,
      showSearch: true,
      total: 0,
      events: [],
      dateRange: [],
      detailOpen: false,
      detail: {},
      summary: { total: 0, highCount: 0, loginThreatCount: 0, probeCount: 0 },
      summaryCards: [
        { key: 'total', label: '安全事件', className: '' },
        { key: 'highCount', label: '高风险', className: 'danger' },
        { key: 'loginThreatCount', label: '登录威胁', className: 'warning' },
        { key: 'probeCount', label: '路径探测', className: 'warning' }
      ],
      eventTypes: [
        { value: 'LOGIN_SUCCESS', label: '登录成功' },
        { value: 'LOGIN_FAILURE', label: '登录失败' },
        { value: 'LOGIN_LOCKED', label: '登录锁定' },
        { value: 'LOGIN_BLOCKED', label: '登录拦截' },
        { value: 'LOGOUT', label: '退出登录' },
        { value: 'HTTP_ANOMALY', label: 'HTTP 异常' },
        { value: 'ADMIN_BOOTSTRAPPED', label: '管理员初始化' }
      ],
      queryParams: {
        current: 1,
        size: 20,
        eventType: undefined,
        severity: undefined,
        clientIp: undefined,
        requestPath: undefined,
        httpStatus: undefined,
        requestId: undefined
      }
    }
  },
  created() {
    this.refresh()
  },
  methods: {
    refresh() {
      this.getList()
      this.getSummary()
    },
    getList() {
      this.loading = true
      const params = { ...this.queryParams }
      if (this.dateRange && this.dateRange.length === 2) {
        params.beginTime = this.dateRange[0]
        params.endTime = this.dateRange[1]
      }
      listSecurityEvents(params)
        .then((response) => {
          this.events = response.data.records || []
          this.total = Number(response.data.total || 0)
        })
        .catch(() => {
          this.events = []
          this.total = 0
        })
        .finally(() => {
          this.loading = false
        })
    },
    getSummary() {
      getSecurityEventSummary(24)
        .then((response) => {
          this.summary = { ...this.summary, ...(response.data || {}) }
        })
        .catch(() => {
          this.summary = { total: 0, highCount: 0, loginThreatCount: 0, probeCount: 0 }
        })
    },
    handleQuery() {
      this.queryParams.current = 1
      this.getList()
    },
    resetQuery() {
      this.dateRange = []
      this.resetForm('queryForm')
      this.handleQuery()
    },
    handleView(row) {
      this.detail = row || {}
      this.detailOpen = true
    },
    eventTypeLabel(value) {
      const match = this.eventTypes.find((item) => item.value === value)
      return match ? match.label : value || '-'
    },
    severityLabel(value) {
      return { HIGH: '高', MEDIUM: '中', LOW: '低', INFO: '信息' }[value] || value || '-'
    },
    severityTag(value) {
      return { HIGH: 'danger', MEDIUM: 'warning', LOW: 'info', INFO: 'success' }[value] || 'info'
    },
    shortHash(value) {
      return value ? value.slice(0, 12) + '…' : '-'
    }
  }
}
</script>

<style lang="scss" scoped>
.summary-row {
  margin-bottom: 18px;
}

.summary-card {
  margin-bottom: 12px;
}

.summary-label,
.summary-tip {
  color: #909399;
  font-size: 13px;
}

.summary-value {
  color: #303133;
  font-size: 28px;
  font-weight: 600;
  line-height: 42px;

  &.danger {
    color: #f56c6c;
  }

  &.warning {
    color: #e6a23c;
  }
}
</style>
