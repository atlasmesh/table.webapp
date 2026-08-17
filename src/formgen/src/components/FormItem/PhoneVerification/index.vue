<template>
  <div class="phone-number-container">
    <!--    :rules="rules"-->
    <el-form ref="form" label-position="top" :model="phoneValidateForm" label-width="80px">
      <el-form-item prop="phoneNumber">
        <el-row :gutter="10">
          <el-col :xs="16" :sm="16" :md="16" :lg="10" :xl="10">
            <el-input
              v-model="phoneValidateForm.phoneNumber"
              size="medium"
              maxlength="11"
              clearable
              :suffix-icon="codeIsTrue ? 'el-icon-check' : ''"
              :disabled="codeIsTrue"
              placeholder="请输入手机号完成验证"
            >
            </el-input>
          </el-col>
          <el-col :xs="6" :sm="6" :md="6" :lg="8" :xl="8">
            <el-button v-if="!codeIsTrue" :disabled="phoneValidateCodeBtn" @click="sendValidateMsgHandle">
              <i class="el-icon-position"></i>
              {{ phoneValidateCodeBtnText }}
            </el-button>
            <el-button v-else @click="handleReSend">
              <i class="el-icon-refresh-right">更 换</i>
            </el-button>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item v-if="open" prop="code" class="code">
        <el-row :gutter="10">
          <el-col :xs="16" :sm="16" :md="16" :lg="10" :xl="10">
            <el-input v-model="phoneValidateForm.code" clearable prefix-icon="el-icon-message" />
          </el-col>
          <el-col :xs="6" :sm="6" :md="6" :lg="8" :xl="8">
            <el-button :disabled="!phoneValidateForm.code" type="primary" @click="validateCodeHandle">
              <i class="el-icon-check icon" /> 确 认
            </el-button>
          </el-col>
        </el-row>
        <span> </span>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import mixin from './mixin'

export default {
  name: 'PhoneVerification',
  mixins: [mixin]
}
</script>

<style lang="scss" scoped>
.code {
  margin-top: 10px;
}

.phone-number-container {
  .input {
    width: 100%;
  }
}

.phone-number-container ::v-deep.el-form-item__label {
  float: left;
}

@media screen and (max-width: 500px) {
  .phone-number-container ::v-deep.el-form-item__label {
    float: none !important;
  }
  ::v-deep.el-form-item .el-form-item__content {
    margin-left: 0 !important;
  }
  .input {
    width: 100% !important;
  }
}

.icon {
  animation: shake 5s infinite; /* 应用名为 "shake" 的动画效果，持续时间为 0.5 秒，无限循环 */
}

@keyframes shake {
  0% {
    transform: rotate(0deg);
  }
  10% {
    transform: rotate(-10deg);
  }
  20% {
    transform: rotate(10deg);
  }
  30% {
    transform: rotate(-10deg);
  }
  40% {
    transform: rotate(10deg);
  }
  50% {
    transform: rotate(-10deg);
  }
  60% {
    transform: rotate(10deg);
  }
  70% {
    transform: rotate(-10deg);
  }
  80% {
    transform: rotate(10deg);
  }
  90% {
    transform: rotate(-10deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
</style>
