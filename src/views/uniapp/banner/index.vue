<template>
  <div class="app-container">
    <el-button class="addition" icon="el-icon-plus" plain type="primary" @click="addBanner">添加首页banner</el-button>
    <el-table style="width: 100%" border :data="bannerList" ref="listTable" row-key="id" v-loading="loading">
      <el-table-column prop="name" label="名称" width="width" align="center"> </el-table-column>
      <el-table-column prop="prop" label="图片" width="width" align="center">
        <template slot-scope="{ row }">
          <img :src="row.url" alt="" class="images" />
        </template>
      </el-table-column>
      <el-table-column prop="prop" label="按钮类型" width="width" align="center">
        <template slot-scope="{ row }">
          <el-tag type="success">{{
            `${row.type === 1 ? '小程序地址' : row.type === 2 ? '链接地址' : '第三方小程序'}`
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="prop" label="操作" width="width" align="center">
        <template slot-scope="{ row, $index }">
          <el-button type="text" plain icon="el-icon-edit" size="mini" @click="changeBanner(row)">修改</el-button>
          <el-button type="text" plain icon="el-icon-delete" size="mini" @click="deleteBanner($index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog
      :title="`${isUpdate ? '修改' : '新增'}`"
      :visible.sync="isShowDialog"
      width="50%"
      :before-close="closeDialog"
    >
      <el-form style="width: 80%" :model="bannerForm" :rules="rules" ref="bannerForm">
        <el-form-item label="名称" label-width="100px" prop="name">
          <el-input v-model="bannerForm.name" auto-complete="off"></el-input>
        </el-form-item>
        <el-form-item label="图片" label-width="100px" prop="url">
          <imageUpload v-model="bannerForm.url" />
        </el-form-item>
        <el-form-item label="跳转类型" label-width="100px">
          <el-radio-group v-model="bannerForm.type">
            <el-radio :label="2">链接地址</el-radio>
            <el-radio :label="1">小程序页面(仅本小程序内)</el-radio>
            <el-radio :label="3">第三方小程序</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="bannerForm.type === 3" label="appId" label-width="100px">
          <el-input v-model="bannerForm.appId" auto-complete="off"></el-input>
        </el-form-item>
        <el-form-item label="跳转路径" label-width="100px">
          <el-input v-model="bannerForm.addressUrl" auto-complete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="closeDialog">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getByKey, saveConfig } from '@/api/uniapp/index'
import Sortable from 'sortablejs'

export default {
  name: 'homeBanner',
  data() {
    return {
      configKey: 'homeBanner',
      bannerForm: {
        name: '',
        url: '',
        type: '',
        addressUrl: '',
        appId: ''
      },
      bannerList: [],
      isUpdate: false,
      isShowDialog: false,
      loading: true,
      rules: {
        name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
        url: [{ required: true, message: '图片地址不能为空', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getBanners()
  },
  methods: {
    addBanner() {
      this.isUpdate = false
      this.isShowDialog = true
      this.bannerForm = {
        name: '',
        url: '',
        type: '',
        addressUrl: ''
      }
    },
    handleSubmit() {
      this.$refs['bannerForm'].validate((valid) => {
        if (valid) {
          if (!this.isUpdate) {
            this.bannerList.push(this.bannerForm)
          }
          saveConfig({ configKey: this.configKey, configValue: this.bannerList }).then((res) => {
            this.msgSuccess(this.isUpdate ? '修改成功' : '新增成功')
            this.isShowDialog = false
          })
        }
      })
    },
    deleteBanner(row) {
      console.log(row)
      this.bannerList.splice(row, 1)
      saveConfig({ configKey: this.configKey, configValue: this.bannerList }).then((res) => {
        this.msgSuccess('删除成功')
      })
    },
    changeBanner(row) {
      this.isShowDialog = true
      this.bannerForm = row
      this.isUpdate = true
    },
    getBanners() {
      getByKey({ configKey: this.configKey }).then((res) => {
        this.loading = false
        this.bannerList = res.data || []
        this.$nextTick(() => {
          this.rowDrop()
        })
      })
    },

    closeDialog() {
      this.$refs['bannerForm'].clearValidate()
      this.isShowDialog = false
    },
    rowDrop() {
      const el = this.$refs.listTable.$el.querySelectorAll('.el-table__body-wrapper > table > tbody')[0]
      this.sortable = Sortable.create(el, {
        ghostClass: 'sortable-ghost',
        setData: function (dataTransfer) {
          dataTransfer.setData('Text', '')
        },
        onEnd: (evt) => {
          let tempBannerList = this.bannerList
          const currRow = tempBannerList.splice(evt.oldIndex, 1)[0]
          tempBannerList.splice(evt.newIndex, 0, currRow)
          this.bannerList = []
          this.$nextTick(() => {
            this.bannerList = tempBannerList
          })
          saveConfig({ configKey: this.configKey, configValue: tempBannerList }).then((res) => {
            this.msgSuccess('修改成功')
            this.dialogVisible = false
          })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.images {
  width: 100px;
  height: 50px;
  object-fit: cover;
}
.app-container {
  padding: 20px;
}
.addition {
  margin-bottom: 10px;
}
</style>
