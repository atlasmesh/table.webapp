<template>
  <div>
    <el-dialog v-if="dialogVisible" :visible.sync="dialogVisible" append-to-body clas="t-dialog" title="选择人员">
      <el-form label-position="top">
        <el-form-item label="系统人员">
          <el-tag
            :disable-transitions="true"
            v-for="(user, index) in selectPersons.userList"
            :key="user.id"
            class="ml5"
            closable
            @close="handleUserListClose(index)"
            >{{ user.nickName }}
          </el-tag>
          <el-button class="select-sys-user" size="medium" @click="handleAssignUser"> 选择系统人员</el-button>
          <p class="desc-text">默认取系统人员的主档数据，例如短信取该账号手机号，邮件则为该账号邮箱</p>
        </el-form-item>
        <el-form-item label="动态输入">
          <template #label> 动态输入 </template>
          <el-select v-model="selectPersons.dynamicField" clearable>
            <el-option v-for="item in fields" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <p class="desc-text">从表单组件字段中取值，例如如从邮箱字段取值，发送给该邮箱</p>
        </el-form-item>
        <el-form-item label="手动输入">
          <el-input v-model="inputVal" placeholder="请输入需要通知的账号" style="width: 60%; margin-top: 3px">
            <template #append>
              <el-button type="primary" @click="handleInputAccount">确认</el-button>
            </template>
          </el-input>
          <p>
            <el-tag
              :disable-transitions="true"
              v-for="(input, index) in selectPersons.inputList"
              :key="index"
              class="ml5"
              closable
              @close="handleUserListClose(index)"
              >{{ input }}
            </el-tag>
          </p>
          <p class="desc-text">支持单独手动输入提醒人员，例如配置的模板为短信则填写手机号；邮件则填写邮箱</p>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </span>
    </el-dialog>
    <user-choose-table ref="userChooseTable" :noRecord="true" @submit="(val) => handleSubmitAssignUser(val)" />
  </div>
</template>
<script>
import UserChooseTable from '@/views/system/user/chooseTable.vue'

export default {
  name: 'ReminderPersons',
  components: { UserChooseTable },
  props: {
    // 表单字段列表
    fields: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      inputVal: '',
      selectPersons: {
        userList: [],
        inputList: [],
        // 动态字段
        dynamicField: null
      },
      dialogVisible: false
    }
  },
  created() {},
  methods: {
    show(params) {
      if (!params || Object.keys(params).length < 3) {
        params = {
          userList: [],
          inputList: [],
          // 动态字段
          dynamicField: null
        }
      }
      this.selectPersons = params
      this.dialogVisible = true
    },
    handleSubmit() {
      this.dialogVisible = false
      this.$emit('submit', this.selectPersons)
    },
    handleAssignUser() {
      this.$refs.userChooseTable.showDialog([])
    },
    handleSubmitAssignUser(val) {
      this.selectPersons.userList = val
    },
    handleInputAccount() {
      if (!this.inputVal) {
        return
      }
      this.selectPersons.inputList.push(this.inputVal)
      this.inputVal = ''
    },
    handleUserListClose(index) {
      this.selectPersons.inputList.splice(index, 1)
    }
  }
}
</script>

<style lang="scss" scoped>
.select-sys-user {
  margin-left: 10px;
}
</style>
