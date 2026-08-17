<template>
  <div class="app-container">
    <ButtonControl
      :getFormDataId="getFormDataId"
      :getFormModel="getFormModel"
      :taskInfo="taskForm"
      v-if="operated"
      class="mb10"
    />
    <el-card class="box-card">
      <el-tabs v-model="activeName">
        <el-tab-pane label="表单信息" name="form">
          <form-info ref="formInfo" :task-id="taskForm.taskId" :instance-id="taskForm.instanceId" />
        </el-tab-pane>
        <el-tab-pane label="流转记录" name="flowRecord">
          <div class="block m20">
            <flow-timeline :flow-record-list="flowRecordList" />
          </div>
        </el-tab-pane>
        <el-tab-pane label="流程图" name="diagramImg">
          <ProcessViewer
            :all-comment-list="processDiagramData.commentList"
            :finished-info="processDiagramData"
            :xml="processDiagramData.bpmnXml"
            style="height: 800px"
          />
          <!--                         :all-comment-list="flowTaskCommentList"-->
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <!--退回流程-->
  </div>
</template>

<script>
import ButtonControl from '@/views/workflow/task/process/ReviewButton.vue'
import ProcessViewer from '../../designer/ProcessViewer'
import FlowTimeline from './FlowTimeline'
import FormInfo from './form'

import { flowRecord, getProcessDiagramData } from '@/api/workflow/todo'

export default {
  name: 'ProcessHandle',
  components: {
    ButtonControl,
    FormInfo,
    ProcessViewer,
    FlowTimeline
  },
  props: {},
  data() {
    return {
      // 流程图
      processDiagramData: {},
      flowRecordList: [], // 流程流转数据
      taskForm: {
        instanceId: '', // 流程实例编号
        deployId: '', // 流程定义编号
        taskId: '', // 流程任务编号
        procDefId: '' // 流程编号
      },
      activeName: 'form',
      assignee: null,
      returnTaskList: [], // 回退列表数据
      // 是否显示操作按钮
      operated: true
    }
  },
  computed: {},
  created() {
    this.taskForm.deployId = this.$route.query && this.$route.query.deployId
    this.taskForm.taskId = this.$route.query && this.$route.query.taskId
    this.taskForm.instanceId = this.$route.query && this.$route.query.procInsId
    this.taskForm.procDefId = this.$route.query && this.$route.query.procDefId
    this.operated = this.$route.query && this.$route.query.operated == 'true'
    this.getFlowRecordList(this.taskForm.instanceId, this.taskForm.deployId)
    getProcessDiagramData({ processInstanceId: this.taskForm.instanceId }).then((res) => {
      this.processDiagramData = res.data
    })
  },
  methods: {
    getFormDataId() {
      if (!this.$refs.formInfo) {
        return null
      }
      return this.$refs.formInfo.formDataId
    },
    getFormModel() {
      if (!this.$refs.formInfo) {
        return null
      }
      return this.$refs.formInfo.getFormModel()
    },
    /** 流程流转记录 */
    getFlowRecordList(procInsId, deployId) {
      const params = { procInsId: procInsId, deployId: deployId }
      flowRecord(params)
        .then((res) => {
          this.flowRecordList = res.data.flowList
        })
        .catch((res) => {
          this.goBack()
        })
    }
  }
}
</script>
<style lang="scss" scoped>
.test-form {
  margin: 15px auto;
  width: 800px;
  padding: 15px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: '';
}

.clearfix:after {
  clear: both;
}

.box-card {
  width: 100%;
  margin-bottom: 20px;
}

.el-tag + .el-tag {
  margin-left: 10px;
}
</style>
