<template>
  <div>
    <el-row>
      <el-col :span="13">
        <el-input :disabled="true" :value="linkUrl" />
      </el-col>
      <el-col :span="11">
        <el-button-group>
          <el-button
            v-clipboard:copy="linkUrl"
            v-clipboard:error="
              () => {
                msgError('复制失败')
              }
            "
            v-clipboard:success="
              () => {
                msgSuccess('复制成功')
              }
            "
            type="primary"
            icon="el-icon-document-copy"
          >
            复制
          </el-button>
          <el-button icon="el-icon-s-promotion" type="primary" @click="handleOpen"> 打开</el-button>
          <el-popover v-if="qrCodeMode === 'popover'" placement="right" trigger="click" width="100">
            <static-qr-code v-if="linkUrl" :callback="qrCodeGenSuccess" :size="130" :text="linkUrl" />
            <el-link
              :underline="false"
              class="text-center width-full"
              size="mini"
              type="primary"
              @click="handleDownloadQrCode"
            >
              下载
            </el-link>
            <el-button slot="reference" type="primary">
              <font-icon class="fa fa-qrcode" />
            </el-button>
          </el-popover>
        </el-button-group>
      </el-col>
      <div v-if="qrCodeMode === 'download'" class="qrcode-wrap">
        <static-qr-code v-if="linkUrl" :callback="qrCodeGenSuccess" :size="194" :text="linkUrl" />
        <el-link class="link" size="mini" type="primary" @click="handleDownloadQrCode"> 保存二维码</el-link>
      </div>
    </el-row>
  </div>
</template>

<script>
import StaticQrCode from '@/components/StaticQrCode'

export default {
  name: 'UrlOperate',
  components: {
    StaticQrCode
  },
  props: {
    // 链接地址
    linkUrl: {
      type: String,
      default: ''
    },
    // 二维码显示模式  popover 或 download
    qrCodeMode: {
      type: String,
      default: 'popover'
    }
  },
  data() {
    return {
      qrCodeFileUrl: null
    }
  },
  methods: {
    handleOpen() {
      window.open(this.linkUrl, '_blank')
    },
    handleDownloadQrCode() {
      this.downloadFile('qrcode.png', this.qrCodeFileUrl)
    },
    qrCodeGenSuccess(dataUrl) {
      this.qrCodeFileUrl = dataUrl
    },
    downloadFile(fileName, content) {
      let aLink = document.createElement('a')
      let blob = this.base64ToBlob(content) // new Blob([content]);
      let evt = document.createEvent('HTMLEvents')
      evt.initEvent('click', true, true) // initEvent 不加后两个参数在FF下会报错  事件类型，是否冒泡，是否阻止浏览器的默认行为
      aLink.download = fileName
      aLink.href = URL.createObjectURL(blob)
      // aLink.dispatchEvent(evt);
      aLink.click()
    },
    // base64转blob
    base64ToBlob(code) {
      let parts = code.split(';base64,')
      let contentType = parts[0].split(':')[1]
      let raw = window.atob(parts[1])
      let rawLength = raw.length
      let uInt8Array = new Uint8Array(rawLength)
      for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i)
      }
      return new Blob([uInt8Array], { type: contentType })
    }
  }
}
</script>

<style lang="scss" scoped>
.link {
  color: #dcdfe6;
  margin-left: 28px;
}

.qrcode-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 28px;
  width: 100%;

  img {
    width: 130px;
  }
}
</style>
