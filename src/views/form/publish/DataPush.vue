<template>
  <el-card>
    <div slot="header">
      <span>数据推送</span>
      <span class="desc-text ml10">将数据以JSON格式推送给三方系统</span>
    </div>
    <el-alert
      title="温馨提示"
      class="m5"
      :closable="false"
      style="width: 98%"
      description="数据提交后将可靠写入投递队列，并以 JSON 推送至 Webhook 地址。接收方应按 eventId 幂等处理并返回 2xx；失败会指数退避重试，最多 8 次后进入死信。"
    >
    </el-alert>
    <div class="p10">
      <el-form :model="form" :rules="rules" size="mini" ref="webhookForm">
        <el-row>
          <el-col :span="5">
            <el-form-item label="" prop="name">
              <el-switch
                v-model="form.enabled"
                active-color="#13ce66"
                active-text="开启"
                inactive-text="关闭"
              ></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="form.enabled">
          <el-col :span="5">
            <el-form-item size="medium" label="请求类型" prop="requestType">
              <el-select v-model="form.requestType" placeholder="活动区域">
                <el-option label="POST" value="POST"></el-option>
                <el-option label="GET" value="GET"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item label="推送地址" prop="url" style="margin-top: 4px">
              <el-input
                style="margin-top: 4px"
                size="medium"
                v-model="form.url"
                placeholder="请输入推送的数据的API地址"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="form.enabled" class="signing-panel">
          <el-col :span="23">
            <div class="signing-title">
              <span>请求签名</span>
              <el-switch
                v-model="form.signingEnabled"
                :disabled="!form.signingSecretVersion"
                active-text="已启用"
                inactive-text="未启用"
              ></el-switch>
            </div>
            <div class="desc-text signing-description">
              使用 HMAC-SHA256 验证请求来源。签名原文为 timestamp.eventId.rawJsonBody，接收方还应校验时间戳并按 eventId
              去重。
            </div>
            <div class="signing-actions">
              <el-tag v-if="form.signingSecretVersion" size="mini" type="success">
                当前密钥 v{{ form.signingSecretVersion }}
              </el-tag>
              <el-tag v-if="form.previousSigningSecretVersion" size="mini" type="warning">
                旧密钥 v{{ form.previousSigningSecretVersion }} 有效至 {{ form.previousSigningSecretExpiresTime }}
              </el-tag>
              <el-button size="mini" type="primary" plain @click="handleRotateKey" v-re-click>
                {{ form.signingSecretVersion ? '轮换签名密钥' : '生成签名密钥' }}
              </el-button>
              <el-button
                v-if="form.previousSigningSecretVersion"
                size="mini"
                type="danger"
                plain
                @click="handleRevokePreviousKey"
                v-re-click
                >立即撤销旧密钥</el-button
              >
            </div>
          </el-col>
        </el-row>
        <el-form-item>
          <el-button size="medium" type="primary" @click="handleSave" v-re-click>保存设置</el-button>
          <el-button size="medium" @click="handleSendTest" v-re-click>发送测试</el-button>
        </el-form-item>
      </el-form>
      <el-divider content-position="left">最近投递</el-divider>
      <div class="mb10">
        <el-button size="mini" icon="el-icon-refresh" @click="loadEvents">刷新</el-button>
      </div>
      <el-table v-loading="eventLoading" :data="events" size="mini" empty-text="暂无投递记录">
        <el-table-column prop="id" label="事件ID" width="170"></el-table-column>
        <el-table-column prop="sourceId" label="数据ID" width="170"></el-table-column>
        <el-table-column prop="eventType" label="事件类型" min-width="130"></el-table-column>
        <el-table-column label="状态" width="100">
          <template slot-scope="scope">
            <el-tag size="mini" :type="statusType(scope.row.status)">{{ statusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="retryTimes" label="尝试次数" width="90"></el-table-column>
        <el-table-column prop="nextAttemptTime" label="下次尝试" width="165"></el-table-column>
        <el-table-column prop="lastError" label="最后错误" min-width="220" show-overflow-tooltip></el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.status === 'dead' || scope.row.status === 'failed'"
              type="text"
              size="mini"
              @click="handleReplay(scope.row)"
              >重放</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog
      title="签名密钥（仅显示一次）"
      :visible.sync="secretDialogVisible"
      width="560px"
      append-to-body
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-alert
        type="warning"
        :closable="false"
        title="请立即复制到接收方的密钥管理系统。关闭后服务端不会再次返回明文。"
      ></el-alert>
      <el-input class="mt15" :value="oneTimeSecret" readonly>
        <el-button
          slot="append"
          v-clipboard:copy="oneTimeSecret"
          v-clipboard:success="() => msgSuccess('复制成功')"
          v-clipboard:error="() => msgError('复制失败')"
          >复制</el-button
        >
      </el-input>
      <div class="desc-text mt10">算法：HMAC-SHA256；密钥版本：v{{ oneTimeSecretVersion }}</div>
      <span slot="footer">
        <el-button type="primary" @click="secretDialogVisible = false">我已安全保存</el-button>
      </span>
    </el-dialog>
  </el-card>
</template>

<script>
import {
  getWebHook,
  saveWebHook,
  sendTestWebHook,
  getWebHookEvents,
  replayWebHookEvent,
  rotateWebHookSigningKey,
  revokePreviousWebHookSigningKey
} from '../../../api/tool/webhook'

export default {
  name: 'DataPush',
  components: {},
  data() {
    return {
      form: {
        sourceType: '',
        sourceId: '',
        enabled: false,
        requestType: 'POST',
        url: '',
        signingEnabled: false,
        signingSecretVersion: 0,
        previousSigningSecretVersion: null,
        previousSigningSecretExpiresTime: null
      },
      eventLoading: false,
      events: [],
      secretDialogVisible: false,
      oneTimeSecret: '',
      oneTimeSecretVersion: null,
      rules: {
        requestType: [{ required: true, message: '请选择请求类型', trigger: 'blur' }],
        url: [
          { required: true, message: '请输入推送地址', trigger: 'blur' },
          { type: 'url', message: '请输入正确的url地址', trigger: ['blur', 'change'] }
        ]
      }
    }
  },
  created() {
    this.form.sourceType = 'form'
    this.form.sourceId = this.$route.query.key
    this.handleQuery()
    this.loadEvents()
  },
  methods: {
    handleQuery() {
      getWebHook(this.form.sourceType, this.form.sourceId).then((res) => {
        if (res.data) {
          this.form = res.data
        }
      })
    },
    handleSendTest() {
      if (this.form.enabled === false) {
        this.msgError('请先开启数据推送')
        return
      }
      this.$refs.webhookForm.validate((valid) => {
        if (valid) {
          sendTestWebHook(this.form).then((res) => {
            if (res.data) {
              this.msgSuccess('发送成功')
            } else {
              this.msgError('发送失败,请检查地址是否正确，并且服务器是否正常和正确响应')
            }
          })
        } else {
          return false
        }
      })
    },
    handleSave() {
      this.$refs.webhookForm.validate((valid) => {
        if (valid) {
          saveWebHook(this.form).then((res) => {
            this.msgSuccess('保存成功')
            this.loadEvents()
          })
        } else {
          return false
        }
      })
    },
    handleRotateKey() {
      this.$refs.webhookForm.validate((valid) => {
        if (!valid) return
        const action = this.form.signingSecretVersion ? '轮换' : '生成'
        this.$confirm(
          `${action}后明文密钥只展示一次。轮换时旧密钥默认继续有效24小时，是否继续？`,
          `${action}签名密钥`,
          { type: 'warning', confirmButtonText: '继续', cancelButtonText: '取消' }
        )
          .then(() => {
            const ensureSaved = this.form.id
              ? Promise.resolve()
              : saveWebHook(Object.assign({}, this.form, { signingEnabled: false }))
            return ensureSaved
              .then(() => rotateWebHookSigningKey('form', this.form.sourceId, 24))
              .then((res) => {
                this.oneTimeSecret = res.data.secret
                this.oneTimeSecretVersion = res.data.version
                this.secretDialogVisible = true
                this.handleQuery()
              })
          })
          .catch(() => {})
      })
    },
    handleRevokePreviousKey() {
      this.$confirm('撤销后使用旧密钥的接收方会立即验签失败，是否继续？', '撤销旧密钥', {
        type: 'warning'
      })
        .then(() => revokePreviousWebHookSigningKey('form', this.form.sourceId))
        .then(() => {
          this.msgSuccess('旧密钥已撤销')
          this.handleQuery()
        })
        .catch(() => {})
    },
    loadEvents() {
      if (!this.form.sourceId) return
      this.eventLoading = true
      getWebHookEvents('form', this.form.sourceId)
        .then((res) => {
          this.events = (res.data && res.data.records) || []
        })
        .finally(() => {
          this.eventLoading = false
        })
    },
    handleReplay(row) {
      replayWebHookEvent(row.id).then(() => {
        this.msgSuccess('已重新加入投递队列')
        this.loadEvents()
      })
    },
    statusText(status) {
      return (
        { pending: '待投递', processing: '投递中', retry: '待重试', success: '成功', failed: '失败', dead: '死信' }[
          status
        ] || status
      )
    },
    statusType(status) {
      return (
        { success: 'success', processing: 'warning', retry: 'warning', failed: 'danger', dead: 'danger' }[status] ||
        'info'
      )
    }
  }
}
</script>

<style lang="scss" scoped>
.signing-panel {
  margin: 4px 0 18px;
  padding: 14px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fafafa;
}

.signing-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 500;
}

.signing-description {
  margin-top: 8px;
  line-height: 1.6;
}

.signing-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
</style>
