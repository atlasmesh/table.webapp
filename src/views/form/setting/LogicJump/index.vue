<template>
  <div>
    <div class="desc-text mb10">设置动态跳转规则之后，设置的普通显示文案或跳转将失效!</div>
    <div class="flex">
      <el-button size="mini" type="primary" @click="addLogic">添加逻辑</el-button>
    </div>
    <el-divider />
    <div v-for="(jumpLogicItem, sIndex) in commitJumpLogicList" :key="sIndex" class="logic-item">
      <div class="close-wrap">
        <el-button class="text-danger" type="text" @click="handelDeleteLogic(sIndex)">
          <i class="el-icon-circle-close remove rotate" />
        </el-button>
      </div>
      <el-row
        v-for="(item, index) in jumpLogicItem.logicList"
        :key="index"
        :gutter="10"
        align="middle"
        class="mt10"
        justify="center"
        type="flex"
      >
        <el-col :span="3">
          <div v-if="index === 0">如果:</div>
          <div v-else>
            <el-select
              v-model="item.relation"
              :disabled="index !== 1"
              @change="(val) => handleRelationChange(val, sIndex)"
            >
              <el-option label="并且" value="AND" />
              <el-option label="或者" value="OR" />
            </el-select>
          </div>
        </el-col>
        <el-col :span="5">
          <el-select v-model="item.formItemId" placeholder="请选择" @change="handleFormTypeChange(item)">
            <el-option
              v-for="projectItem in allProjectItemList"
              :key="projectItem.id"
              :label="projectItem.textLabel"
              :value="projectItem.formItemId"
            >
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select v-model="item.expression" placeholder="请选择" @change="handleExpressionChange(item)">
            <el-option v-if="basicTypes.includes(item.type)" label="等于" value="eq"></el-option>
            <el-option v-if="basicTypes.includes(item.type)" label="不等于" value="ne"></el-option>
            <el-option v-if="numValTypes.includes(item.type)" label="大于" value="gt"></el-option>
            <el-option v-if="numValTypes.includes(item.type)" label="小于" value="lt"></el-option>
            <el-option v-if="numValTypes.includes(item.type)" label="大于等于" value="ge"></el-option>
            <el-option v-if="numValTypes.includes(item.type)" label="小于等于" value="le"></el-option>
            <el-option label="包含" value="ct" v-if="['INPUT', 'TEXTAREA', 'CHECKBOX'].includes(item.type)">
            </el-option>
            <el-option label="不包含" value="nc" v-if="['INPUT', 'TEXTAREA', 'CHECKBOX'].includes(item.type)">
            </el-option>
            <el-option label="为空" value="null"></el-option>
            <el-option label="不为空" value="notnull"></el-option>
          </el-select>
        </el-col>
        <el-col :span="8">
          <div :class="[item.expression === 'null' || item.expression === 'notnull' ? 'disable' : '']">
            <el-input
              v-if="['INPUT', 'TEXTAREA', 'NUMBER', 'RATE', 'SLIDER'].includes(item.type)"
              v-model="item.optionValue"
              placeholder="请输入内容"
            ></el-input>
            <el-date-picker
              v-else-if="item.type === 'DATE'"
              v-model="item.optionValue"
              class="width100"
              format="yyyy-MM-dd"
              placeholder="选择日期"
              type="date"
              value-format="yyyy-MM-dd"
            >
            </el-date-picker>
            <el-select v-else v-model="item.optionValue" class="width100">
              <el-option
                v-for="item in getFormItemOptions(item.formItemId)"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </el-col>
        <el-col :span="3">
          <div class="icon-box">
            <el-button type="text" @click="handelAddLogicList(sIndex)">
              <i class="el-icon-circle-plus-outline" />
            </el-button>
            <el-button v-if="index !== 0" type="text" @click="handelDeleteLogicList(sIndex, index)">
              <i class="el-icon-remove-outline remove text-danger" />
            </el-button>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="mt10">
        <el-col :span="3">
          <el-select v-model="jumpLogicItem.promptJump.promptJumpType">
            <el-option label="提示" value="prompt" />
            <el-option label="跳转" value="jump" />
          </el-select>
        </el-col>
        <el-col :span="21">
          <el-input v-model="jumpLogicItem.promptJump.promptJumpContent" placeholder="请输入内容"></el-input>
        </el-col>
      </el-row>
      <el-divider></el-divider>
    </div>
  </div>
</template>
<script>
import { listProjectItemRequest } from '@/api/project/form'

export default {
  name: 'LogicJump',
  props: {
    submitSettingForm: {
      type: Object
    }
  },
  data() {
    return {
      allProjectItemList: [],
      basicTypes: ['NUMBER', 'RATE', 'SLIDER', 'DATE', 'INPUT', 'TEXTAREA', 'RADIO', 'IMAGE_SELECT', 'SELECT'],
      numValTypes: ['NUMBER', 'RATE', 'SLIDER', 'DATE'],
      commitJumpLogicList: [
        {
          promptJump: {
            promptJumpContent: '',
            promptJumpType: 'prompt'
          },
          logicList: [
            {
              formItemId: null,
              relation: '',
              expression: '',
              optionValue: '',
              type: ''
            }
          ]
        }
      ]
    }
  },
  mounted() {
    this.formKey = this.$route.query.key
    this.queryProjectItems()
    if (this.submitSettingForm.commitJumpLogicList && this.submitSettingForm.commitJumpLogicList.length > 0) {
      // json 深拷贝 避免引用
      this.commitJumpLogicList = this.commitJumpLogicList = JSON.parse(
        JSON.stringify(this.submitSettingForm.commitJumpLogicList)
      )
    }
  },
  methods: {
    addLogic() {
      this.commitJumpLogicList.push({
        promptJump: {
          promptJumpContent: '',
          promptJumpType: 'prompt'
        },
        logicList: [
          {
            formItemId: null,
            relation: '',
            expression: '',
            optionValue: '',
            type: ''
          }
        ]
      })
    },
    handelAddLogicList(index) {
      let item = this.commitJumpLogicList[index]
      item.logicList.push({
        relation: item.logicList[1] ? item.logicList[1].relation : '',
        formItemId: null,
        expression: '',
        optionValue: '',
        type: ''
      })
    },
    handelDeleteLogicList(sIndex, index) {
      this.commitJumpLogicList[sIndex].logicList.splice(index, 1)
    },
    handelDeleteLogic(sIndex) {
      this.commitJumpLogicList.splice(sIndex, 1)
    },
    queryProjectItems() {
      listProjectItemRequest({ key: this.formKey }).then((res) => {
        this.allProjectItemList = res.data.filter((item) => {
          return item.type !== 'PAGINATION'
        })
      })
    },
    handleRelationChange(val, index) {
      this.commitJumpLogicList[index].logicList.forEach((item) => {
        item.relation = val
      })
    },
    handleFormTypeChange(item) {
      item.type = item.formItemId.replace(/\d+/, '').toUpperCase()
      item.optionValue = null
      item.expression = null
    },
    handleExpressionChange(item) {
      console.log(item)
      if (item.expression === 'null' || item.expression === 'notnull') {
        item.optionValue = null
      }
    },
    getFormItemOptions(formItemId) {
      let formItem = this.allProjectItemList.find((item) => item.formItemId === formItemId)
      if (formItem) {
        return formItem.scheme.config.options
      }
      return []
    }
  }
  // 调接口
}
</script>
<style scoped lang="scss">
.width100 {
  width: 100%;
}

.icon-box {
  margin-left: 20px;
  float: left;
}

.logic-item {
  position: relative;

  .close-wrap {
    position: absolute;
    right: 0;
    top: -30px;

    i {
      font-size: 20px;
    }
  }
}

.disable {
  pointer-events: none;
  cursor: not-allowed;
}

::v-deep .disable input {
  background-color: #f6f8f9;
  border-color: #e4e7ed;
  color: #c0c4cc;
  cursor: not-allowed;
  position: relative;
}

.rotate {
  transition: transform 0.5s;
}

.rotate:hover {
  transform: rotate(90deg);
}
</style>
