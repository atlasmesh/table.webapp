<template>
  <el-card>
    <div slot="header">
      <span>数据助手</span>
      <span class="desc-text ml10">自动化帮助管理数据</span>
    </div>
    <div class="p10">
      <el-tabs type="card" class="t-tabs">
        <el-tab-pane label="智能提醒">
          <el-button size="medium" type="primary" @click="handleAddReminder">
            <i class="el-icon-plus" />
            新建提醒任务
          </el-button>
          <div v-if="dataReminderList && dataReminderList.length" class="reminder-list-wrap">
            <div v-for="reminderItem in dataReminderList" :key="reminderItem.id" class="reminder-item">
              <div class="header">
                <div class="title">
                  {{ reminderItem.reminderName }}
                </div>
                <div class="op-btn">
                  <el-link :underline="false" class="mr10" type="primary" @click="handleEditReminder(reminderItem)">
                    编辑
                  </el-link>
                  <el-link :underline="false" type="danger" @click="handleDeleteReminder(reminderItem)"> 删除</el-link>
                </div>
              </div>
              <div class="desc-text">提醒类型：{{ reminderItem.reminderTypeDesc }}</div>
              <div class="desc-text">提醒条件：{{ reminderItem.reminderConditionTypeDesc }}</div>
              <div class="desc-text">创建时间：{{ reminderItem.createTime }}</div>
            </div>
          </div>
          <el-empty v-else description="暂无推送，快去创建吧" />
        </el-tab-pane>
        <el-dialog
          v-if="dataReminderDialogVisible"
          :title="dataReminderFormTitle"
          :visible.sync="dataReminderDialogVisible"
          :close-on-click-modal="false"
          class="t-dialog"
        >
          <el-form ref="dataReminderForm" :model="dataReminderForm" :rules="dataReminderRules" label-width="80px">
            <el-form-item label="任务名称" prop="reminderName">
              <el-input v-model="dataReminderForm.reminderName" placeholder="请输入提醒任务名称" />
            </el-form-item>
            <el-form-item label="是否启用" prop="reminderStatus">
              <el-switch v-model="dataReminderForm.reminderStatus" />
            </el-form-item>
            <el-form-item label="提醒时机" prop="reminderType">
              <el-select v-model="dataReminderForm.reminderType">
                <el-option
                  v-for="item in reminderTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-if="dataReminderForm.reminderType === 2"
              label="修改配置"
              prop="reminderExt.updateTriggerType"
            >
              <el-select v-model="dataReminderForm.reminderExt.updateTriggerType">
                <el-option
                  v-for="item in updateTriggerTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <el-select
                v-if="dataReminderForm.reminderExt.updateTriggerType === 2"
                v-model="dataReminderForm.reminderExt.updateTriggerFields"
                collapse-tags
                multiple
              >
                <el-option v-for="item in fields" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
              时开始推送提醒
            </el-form-item>
            <div v-if="dataReminderForm.reminderType === 3">
              <el-form-item label="时间配置" prop="reminderExt.startTime">
                <el-date-picker
                  v-model="dataReminderForm.reminderExt.startTime"
                  class="mr5"
                  default-time="12:00:00"
                  placeholder="选择开始通知时间"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="dataReminderForm.reminderExt.endTime"
                  default-time="12:00:00"
                  placeholder="选择结束通知时间"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
                <p class="ml10 text-secondary-color extra-small-font-size">请注意：提醒时间需包含在此范围内才会触发</p>
              </el-form-item>
            </div>
            <div v-if="dataReminderForm.reminderType === 4">
              <el-form-item label="时间配置" prop="reminderExt.timeField">
                <el-row :gutter="5">
                  <el-col :span="4">
                    <el-select v-model="dataReminderForm.reminderExt.timeField">
                      <el-option
                        v-for="item in allTimeFields"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-col>
                  <el-col :span="4">
                    <el-select v-model="dataReminderForm.reminderExt.timeFieldMode" @change="handleTimeFieldModeChange">
                      <el-option
                        v-for="item in timeFieldModeTypeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-col>
                  <el-col v-if="dataReminderForm.reminderExt.timeFieldMode !== 1" :span="3">
                    <el-input-number
                      v-model="dataReminderForm.reminderExt.timeFieldValue"
                      :controls="false"
                      style="width: 100%"
                    />
                  </el-col>
                  <el-col v-if="dataReminderForm.reminderExt.timeFieldMode !== 1" :span="3">
                    <el-select v-model="dataReminderForm.reminderExt.timeFieldValueUnit">
                      <el-option
                        v-for="item in timeFieldValueUnitOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-col>
                  <el-col
                    v-if="getTimeFieldObj && getTimeFieldObj.scheme && getTimeFieldObj.scheme.type == 'date'"
                    :span="2"
                  >
                    <el-time-picker
                      v-model="dataReminderForm.reminderExt.timeFieldTimeValue"
                      default-time="YYYY-MM-DD HH:mm:ss"
                      format="HH:mm"
                      placeholder="几点开始推送"
                      value-format="HH:mm"
                    >
                    </el-time-picker>
                  </el-col>
                  开始推送提醒
                </el-row>
              </el-form-item>
            </div>
            <div v-show="dataReminderForm.reminderType === 3 || dataReminderForm.reminderType === 4">
              <el-form-item label="重复方式" prop="reminderExt.repeatMode">
                <el-select v-model="dataReminderForm.reminderExt.repeatMode">
                  <el-option
                    v-for="item in repeatModeOptionsFilter"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <el-date-picker
                  v-if="dataReminderForm.reminderType === 4"
                  v-model="dataReminderForm.reminderExt.endTime"
                  class="ml5"
                  default-time="12:00:00"
                  placeholder="选择结束通知时间"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>

                <el-button
                  v-if="dataReminderForm.reminderExt.repeatMode == 7"
                  class="ml5"
                  size="mini"
                  type="primary"
                  @click="handleShowCron"
                >
                  {{ dataReminderForm.reminderExt.cronExpression ? '修改' : '定义' }}
                </el-button>
                <p class="ml10 text-secondary-color extra-small-font-size">
                  将在指定周期内的字段时间点触发；如果数据量大，可能会有延迟
                </p>
              </el-form-item>
            </div>
            <el-form-item label="提醒条件" prop="reminderConditionType">
              <el-select v-model="dataReminderForm.reminderConditionType">
                <el-option
                  v-for="item in reminderConditionTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-if="dataReminderForm.reminderConditionType === 2"
              label="条件配置"
              prop="reminderConditionValue"
            >
              <data-filter
                :fields="fields"
                :form-data-filter="dataReminderForm.reminderConditionValue"
                @filter="handleFilterChange"
              />
            </el-form-item>
            <el-form-item label="提醒方式" prop="pushConfig.pushType">
              <el-select v-model="dataReminderForm.pushConfig.pushType" @change="handleReminderPushTypeChange">
                <el-option
                  v-for="item in reminderPushTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-if="dataReminderForm.pushConfig.pushType === 1"
              label="通知模板"
              prop="pushConfig.pushChannelId"
            >
              <el-select v-model="dataReminderForm.pushConfig.pushChannelId" @change="handleChangePushChannelId">
                <el-option v-for="item in msgTemplateList" :key="item.id" :label="item.templateName" :value="item.id" />
              </el-select>
              <el-button
                v-if="dataReminderForm.pushConfig.pushChannelId"
                class="ml5"
                size="medium"
                @click="handleMsgParamsConfig"
              >
                配置参数
              </el-button>
            </el-form-item>
            <el-form-item v-if="dataReminderForm.pushConfig.pushType === 1" label="提醒人员" prop="reminderPersons">
              <reminder-persons
                ref="reminderPersons"
                :fields="fields"
                @submit="(val) => (dataReminderForm.reminderPersons = val)"
              />
              <el-button class="ml5" size="medium" @click="handleShowReminderPersons"> 设置接收人</el-button>
            </el-form-item>
            <el-form-item
              v-if="dataReminderForm.pushConfig.pushType === 2"
              label="推送地址"
              prop="pushConfig.webhookUrl"
            >
              <div class="desc-text">默认会往接口POST推送数据，该条全部数据</div>
              <el-input v-model="dataReminderForm.pushConfig.webhookUrl" placeholder="请输入WebHook推送地址" />
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="dataReminderDialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="handleSaveReminder">确 定</el-button>
          </span>
        </el-dialog>
      </el-tabs>
    </div>
    <el-dialog :visible.sync="openCron" append-to-body class="scrollbar" destroy-on-close title="Cron表达式生成器">
      <crontab :expression="expression" @fill="crontabFill" @hide="openCron = false"></crontab>
    </el-dialog>
    <config-params
      v-if="dataReminderForm.pushConfig && dataReminderForm.pushConfig.pushChannelId"
      ref="msgTemplateConfig"
      :fields="fields"
      :select-template-id="dataReminderForm.pushConfig.pushChannelId"
      :template-list="msgTemplateList"
      @submit="(val) => (dataReminderForm.pushConfig.templateParamMapping = val)"
    />
  </el-card>
</template>

<script>
import {
  addDataHelperReminders,
  delDataHelperReminders,
  getDataHelperReminders,
  listDataHelperReminders,
  updateDataHelperReminders
} from '@/api/project/dataHelper'
import DataFilter from '@/views/form/data/filter.vue'
import { listFormFieldsRequest } from '@/api/project/form'
import { listMsgTemplate } from '@/api/system/msgtemplate'
import Crontab from '@/components/Crontab/Crontab.vue'
import ReminderPersons from '@/views/form/publish/DataHelper/ReminderPersons.vue'
import ConfigParams from '@/views/form/publish/DataHelper/ConfigParams.vue'

export default {
  name: 'DataHelper',
  components: { ReminderPersons, ConfigParams, Crontab, DataFilter },
  data() {
    return {
      dataReminderList: [],
      dataReminderDialogVisible: false,
      reminderTypeOptions: [
        { label: '新数据提交时', value: 1 },
        { label: '修改已有数据时', value: 2 },
        { label: '自定义时间', value: 3 },
        { label: '根据表单内日期字段', value: 4 }
      ],
      reminderConditionTypeOptions: [
        { label: '任意数据', value: 1 },
        { label: '满足条件的数据', value: 2 }
      ],
      reminderPushTypeOptions: [
        { label: '消息通知', value: 1 },
        { label: 'WebHook', value: 2 }
      ],
      updateTriggerTypeOptions: [
        { label: '任意字段', value: 1 },
        { label: '指定字段', value: 2 }
      ],
      repeatModeOptions: [
        { label: '不重复', value: 1 },
        { label: '每天', value: 2 },
        { label: '每周', value: 3 },
        { label: '两周', value: 4 },
        { label: '每月', value: 5 },
        { label: '每年', value: 6 },
        { label: '自定义', value: 7 }
      ],
      timeFieldModeTypeOptions: [
        { label: '当时', value: 1 },
        { label: '之前', value: 2 },
        { label: '之后', value: 3 }
      ],
      timeFieldValueUnitOptions: [
        { label: '分钟', value: 1 },
        { label: '小时', value: 2 },
        { label: '天', value: 3 }
      ],
      dataReminderFormTitle: '新建提醒',
      formKey: '',
      dataReminderForm: {},
      dataReminderRules: {
        reminderName: [{ required: true, message: '请输入提醒名称', trigger: 'blur' }],
        reminderStatus: [{ required: true, message: '请选择是否开启', trigger: 'blur' }],
        reminderType: [{ required: true, message: '请选择通知类型', trigger: 'blur' }],
        'pushConfig.pushChannelId': [{ required: true, message: '手机号码不能为空', trigger: 'blur' }],
        reminderConditionType: [{ required: true, message: '请选择通知条件类型', trigger: 'blur' }]
      },
      fields: [],
      msgTemplateList: [],
      // 是否显示Cron表达式弹出层
      openCron: false,
      // 传入的表达式
      expression: ''
    }
  },
  created() {
    this.formKey = this.$route.query.key
    this.queryDataReminderList()
    this.queryFormFields()
    this.handleQueryMsgTemplate()
  },
  computed: {
    repeatModeOptionsFilter() {
      return this.dataReminderForm.reminderType === 4
        ? this.repeatModeOptions.filter((item) => item.value !== 7)
        : this.repeatModeOptions
    },
    allTimeFields() {
      return this.fields.filter(
        (item) =>
          item.value.toLowerCase().includes('time') ||
          (item.value.toLowerCase().includes('date') && item.value != 'updateBy')
      )
    },
    // 获取选中字段的时间格式
    getTimeFieldObj() {
      const timeField = this.dataReminderForm.reminderExt.timeField
      if (timeField) {
        const timeFieldItem = this.allTimeFields.find((item) => item.value === timeField)
        return timeFieldItem || {}
      }
      return {}
    }
  },
  methods: {
    // 查询表单字段
    queryFormFields() {
      listFormFieldsRequest(this.formKey).then((res) => {
        this.fields = res.data
      })
    },
    queryDataReminderList() {
      listDataHelperReminders({ formKey: this.formKey }).then((res) => {
        this.dataReminderList = res.data
      })
    },
    handleReminderPushTypeChange(val) {
      if (val === 2) {
        this.dataReminderForm.reminderPersons = null
      }
    },
    handleAddReminder() {
      this.dataReminderFormTitle = '新建提醒'
      this.dataReminderForm = {
        formKey: '',
        reminderName: '',
        reminderStatus: true,
        reminderType: 1,
        reminderPersons: {},
        reminderConditionType: 1,
        reminderConditionValue: { rel: 'AND', conditionList: [] },
        pushConfig: {
          pushChannelId: null,
          pushType: 1,
          pushChannelType: null,
          templateParamMapping: {},
          webhookUrl: ''
        },
        reminderExt: {
          updateTriggerType: 1,
          updateTriggerFields: [],
          startTime: null,
          endTime: null,
          timeField: null,
          timeFieldMode: 1,
          timeFieldValue: 1,
          timeFieldTimeValue: null,
          timeFieldValueUnit: 1,
          repeatMode: 1,
          cronExpression: ''
        }
      }
      this.dataReminderDialogVisible = true
    },
    /** cron表达式按钮操作 */
    handleShowCron() {
      this.expression = this.dataReminderForm.reminderExt.cronExpression
      this.openCron = true
    },
    /** 确定后回传值 */
    crontabFill(value) {
      this.dataReminderForm.reminderExt.cronExpression = value
    },
    handleEditReminder(reminderItem) {
      this.dataReminderFormTitle = '编辑提醒'
      getDataHelperReminders(reminderItem.id).then((res) => {
        this.dataReminderForm = res.data
        this.dataReminderDialogVisible = true
      })
    },
    handleDeleteReminder(reminderItem) {
      this.$confirm('此操作将永久删除该提醒, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          delDataHelperReminders(reminderItem.id).then((res) => {
            this.msgSuccess('删除成功')
            this.queryDataReminderList()
          })
        })
        .catch(() => {})
    },
    handleQueryMsgTemplate() {
      listMsgTemplate({}).then((res) => {
        this.msgTemplateList = res.data
      })
    },
    handleTimeFieldModeChange() {
      this.dataReminderForm.reminderExt.timeFieldTimeValue = null
    },
    handleFilterChange(filter) {
      this.dataReminderForm.reminderConditionValue = {
        ...filter,
        conditionList: filter.conditionList
          .filter((item) => {
            return item.formItemId && item.method
          })
          .map((item) => {
            return {
              formItemId: item.formItemId,
              method: item.method,
              value: item.value
            }
          })
      }
    },
    handleShowReminderPersons() {
      this.$refs.reminderPersons.show(this.dataReminderForm.reminderPersons)
    },
    handleMsgParamsConfig() {
      this.$refs.msgTemplateConfig.show(this.dataReminderForm.pushConfig.templateParamMapping)
    },
    handleChangePushChannelId(val) {
      console.log(this.msgTemplateList.find((item) => item.id === val))
      this.dataReminderForm.pushConfig.pushChannelType = this.msgTemplateList.find(
        (item) => item.id === val
      ).templateType
    },
    handleSaveReminder() {
      // 检查是否选择了推送人
      if (
        this.dataReminderForm.pushConfig.pushType === 1 &&
        (!this.dataReminderForm.reminderPersons.userList || !this.dataReminderForm.reminderPersons.userList.length) &&
        (!this.dataReminderForm.reminderPersons.inputList || !this.dataReminderForm.reminderPersons.inputList.length) &&
        !this.dataReminderForm.reminderPersons.dynamicField
      ) {
        this.msgError('请选择推送人')
        return
      }
      this.dataReminderForm.formKey = this.formKey
      this.$refs['dataReminderForm'].validate((valid) => {
        if (valid) {
          if (this.dataReminderForm.id) {
            updateDataHelperReminders(this.dataReminderForm).then((res) => {
              this.dataReminderDialogVisible = false
              this.msgSuccess('保存成功')
              this.queryDataReminderList()
            })
          } else {
            addDataHelperReminders(this.dataReminderForm).then((res) => {
              this.dataReminderDialogVisible = false
              this.msgSuccess('保存成功')
              this.queryDataReminderList()
            })
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.reminder-item {
  border: 1px solid #eee;
  padding: 20px;
  margin: 10px 0;
  border-radius: 8px;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;
  }

  .desc-text {
    color: #999;
    line-height: 20px;
  }
}
</style>
