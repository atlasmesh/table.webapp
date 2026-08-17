<template>
  <el-card>
    <div slot="header">
      <span>公开发布</span>
      <span class="desc-text m20">公开发布后，所有访问的用户都能够填写数据</span>
    </div>
    <p class="desc-text m20 m20">开启后，会生成表单填写链接，所有即可填写表单</p>
    <el-switch v-model="publishStatus" class="ml35" @change="handlePublishChange" />
    <url-operate v-if="publishStatus" :link-url="createDataLink" class="mt20 ml25" qr-code-mode="download" />
    <el-divider />
    <p class="desc-text m20">
      给链接添加扩展属性值，生成多个链接地址。这些地址可以发布到不同的渠道中，用来区分数据来源
    </p>
    <el-row class="ml20 mb10" :gutter="10">
      <el-col :span="12">
        <el-input :value="createDataLink" disabled readonly />
      </el-col>
      <el-col :span="8">
        <el-input v-model.trim="extValue" placeholder="扩展值" />
      </el-col>
      <el-col :span="3">
        <el-button type="primary" @click="handleSaveLinkExt"> 生成链接</el-button>
      </el-col>
    </el-row>
    <el-divider />
    <div v-if="publishStatus">
      <el-row v-for="ext in linkExtList" :key="ext.id" type="flex" justify="center" align="middle" class="ml20 mb10">
        <el-col :span="3">
          <span class="ext-label one-text-overflow">
            {{ ext.extValue }}
          </span>
        </el-col>
        <el-col :span="21">
          <url-operate :link-url="`${createDataLink}?ext=${ext.extValue}`" style="margin: 0 !important" />
        </el-col>
        <el-col :span="1" class="delete-icon">
          <i class="el-icon-delete text-danger" @click="handleDeleteLinkExt(ext)" />
        </el-col>
      </el-row>
    </div>
  </el-card>
</template>

<script>
import UrlOperate from './UrlOperate'
import {
  deleteFormLinkExtRequest,
  getFormLinkExtListRequest,
  getFormStatusRequest,
  publishFormRequest,
  saveFormLinkExtRequest,
  stopPublishFormRequest
} from '../../../api/project/publish'

export default {
  name: 'DesignatedPublish',
  components: {
    UrlOperate
  },
  data() {
    return {
      publishStatus: false,
      createDataLink: '',
      formKey: '',
      extValue: '',
      linkExtList: []
    }
  },
  created() {
    this.formKey = this.$route.query.key
    let url = window.location.protocol + '//' + window.location.host
    this.createDataLink = `${url}/s/${this.formKey}`
    this.getProjectStatus()
    this.getFormLinkExtList()
  },
  methods: {
    getProjectStatus() {
      getFormStatusRequest(this.formKey).then((res) => {
        if (res.data.status == 2) {
          this.publishStatus = true
        } else {
          this.publishStatus = false
        }
      })
    },
    getFormLinkExtList() {
      getFormLinkExtListRequest(this.formKey).then((res) => {
        this.linkExtList = res.data
      })
    },
    handleSaveLinkExt() {
      if (!this.extValue) {
        this.msgWarning('请输入扩展名')
        return
      }
      if (!this.publishStatus) {
        this.msgError('生成失败，请先发布表单')
        return
      }
      saveFormLinkExtRequest({
        formKey: this.formKey,
        extValue: this.extValue
      }).then(() => {
        this.msgSuccess('保存成功')
        this.extValue = ''
        this.getFormLinkExtList()
      })
    },
    handleDeleteLinkExt(row) {
      deleteFormLinkExtRequest(row).then(() => {
        this.msgSuccess('删除成功')
        this.getFormLinkExtList()
      })
    },
    handlePublishChange(val) {
      if (val) {
        this.publishProject()
      } else {
        this.stopPublishProject()
      }
    },
    publishProject() {
      publishFormRequest({ formKey: this.formKey }).then(() => {
        this.publishStatus = true
        this.msgSuccess('发布成功')
      })
    },
    stopPublishProject() {
      stopPublishFormRequest({ formKey: this.formKey }).then((res) => {
        if (res.data) {
          this.msgSuccess('停止成功')
          this.getProjectStatus()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.delete-icon {
  cursor: pointer;
  z-index: 999;
}
.ext-label {
  color: #303133;
}
</style>
