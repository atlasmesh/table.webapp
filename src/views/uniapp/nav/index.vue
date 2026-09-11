<template>
  <div class="app-container">
    <el-button class="addition" icon="el-icon-plus" plain type="primary" @click="addNav">添加自定义按钮</el-button>
    <el-table style="width: 100%" border :data="navList" ref="listTable" row-key="id" v-loading="loading">
      <el-table-column prop="name" label="按钮名称" width="width" align="center"> </el-table-column>
      <el-table-column prop="url" label="按钮图片" width="width" align="center">
        <template slot-scope="{ row }">
          <img :src="row.imgUrl" alt="" class="images" />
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
          <el-button type="text" plain icon="el-icon-edit" size="mini" @click="changeNav(row)">修改</el-button>
          <el-button type="text" plain icon="el-icon-delete" size="mini" @click="deleteNav($index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog
      :title="`${isUpdate ? '修改' : '新增'}`"
      :visible.sync="isShowDialog"
      width="50%"
      :before-close="closeDialog"
    >
      <el-form style="width: 80%" :model="navForm" :rules="rules" ref="navForm">
        <el-form-item label="按钮名称" label-width="100px" prop="name">
          <el-input v-model="navForm.name" auto-complete="off"></el-input>
        </el-form-item>
        <el-form-item label="跳转类型" label-width="100px" prop="type">
          <el-radio-group v-model="navForm.type">
            <el-radio :label="2">链接地址</el-radio>
            <el-radio :label="1">小程序页面(仅本小程序内)</el-radio>
            <el-radio :label="3">第三方小程序</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="navForm.type === 3" label="appId" label-width="100px">
          <el-input v-model="navForm.appId" auto-complete="off"></el-input>
        </el-form-item>
        <el-form-item label="跳转路径" label-width="100px" prop="addressUrl">
          <el-input v-model="navForm.addressUrl" auto-complete="off"></el-input>
        </el-form-item>
        <el-form-item label="按钮图片" label-width="100px" prop="imgUrl">
          <imageUpload v-model="navForm.imgUrl" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getByKey, saveConfig } from '@/api/uniapp/index'
import Sortable from 'sortablejs'

export default {
  name: 'homeNav',
  data() {
    return {
      configKey: 'homeNav',
      navForm: {
        name: '',
        imgUrl: '',
        type: '',
        addressUrl: '',
        appId: ''
      },
      navList: [],
      isUpdate: false,
      isShowDialog: false,
      loading: true,
      rules: {
        name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
        imgUrl: [{ required: true, message: '图片地址不能为空', trigger: 'blur' }],
        type: [{ required: true, message: '必须选择跳转类型', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getNav()
  },
  methods: {
    addNav() {
      this.navForm = {
        name: '',
        imgUrl: '',
        type: '',
        addressUrl: ''
      }
      this.isUpdate = false
      this.isShowDialog = true
    },
    handleSubmit() {
      this.$refs['navForm'].validate((valid) => {
        if (valid) {
          if (!this.isUpdate) {
            this.navList.push(this.navForm)
          }
          saveConfig({ configKey: this.configKey, configValue: this.navList }).then((res) => {
            this.msgSuccess(this.isUpdate ? '修改成功' : '新增成功')
            this.isShowDialog = false
          })
        }
      })
    },
    deleteNav(row) {
      this.navList.splice(row, 1)
      //  this.homeBannerConfig.configValue.push(this.bannerForm)
      saveConfig({ configKey: this.configKey, configValue: this.navList }).then((res) => {
        this.msgSuccess('删除成功')
      })
    },
    changeNav(row) {
      this.isShowDialog = true
      this.navForm = row
      this.isUpdate = true
    },
    getNav() {
      getByKey({ configKey: this.configKey }).then((res) => {
        this.loading = false
        this.navList = res.data || []
        this.$nextTick(() => {
          this.rowDrop()
        })
      })
    },
    cancel() {
      this.isShowDialog = false
      this.$refs['navForm'].clearValidate()
    },
    closeDialog() {
      this.$refs['navForm'].clearValidate()
      this.isShowDialog = false
      this.navForm = {
        name: '',
        imgUrl: '',
        type: '',
        addressUrl: ''
      }
    },
    rowDrop() {
      const el = this.$refs.listTable.$el.querySelectorAll('.el-table__body-wrapper > table > tbody')[0]
      this.sortable = Sortable.create(el, {
        ghostClass: 'sortable-ghost',
        setData: function (dataTransfer) {
          dataTransfer.setData('Text', '')
        },
        onEnd: (evt) => {
          let tempNavList = this.navList
          const currRow = tempNavList.splice(evt.oldIndex, 1)[0]
          tempNavList.splice(evt.newIndex, 0, currRow)
          this.navList = []
          this.$nextTick(() => {
            this.navList = tempNavList
          })
          saveConfig({ configKey: this.configKey, configValue: tempNavList }).then((res) => {
            this.msgSuccess('修改成功')
          })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.images {
  width: 50px;
  height: 50px;
  object-fit: contain;
}
.app-container {
  padding: 20px;
}
.addition {
  margin-bottom: 10px;
}
</style>
