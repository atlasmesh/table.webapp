<template>
  <img
    v-if="dataUrl"
    :src="dataUrl"
    :width="normalizedSize"
    :height="normalizedSize"
    :style="imageStyle"
    class="static-qr-code"
    alt="QR code"
  />
</template>

<script>
import QRCode from 'qrcode'

const CORRECT_LEVEL_MAP = {
  0: 'M',
  1: 'L',
  2: 'H',
  3: 'Q'
}

export default {
  name: 'StaticQrCode',
  props: {
    text: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      default: 200
    },
    margin: {
      type: Number,
      default: 20
    },
    colorDark: {
      type: String,
      default: '#000000'
    },
    colorLight: {
      type: String,
      default: '#FFFFFF'
    },
    correctLevel: {
      type: [Number, String],
      default: 1
    },
    qid: {
      type: String,
      default: ''
    },
    callback: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      dataUrl: '',
      lastSignature: ''
    }
  },
  computed: {
    normalizedSize() {
      return Math.max(32, Math.round(this.size || 200))
    },
    imageStyle() {
      return {
        width: `${this.normalizedSize}px`,
        height: 'auto',
        maxWidth: '100%',
        aspectRatio: '1 / 1',
        objectFit: 'contain'
      }
    }
  },
  watch: {
    text: 'scheduleRender',
    size: 'scheduleRender',
    margin: 'scheduleRender',
    colorDark: 'scheduleRender',
    colorLight: 'scheduleRender',
    correctLevel: 'scheduleRender'
  },
  mounted() {
    this.renderQrCode()
  },
  methods: {
    scheduleRender() {
      this.$nextTick(this.renderQrCode)
    },
    renderQrCode() {
      if (!this.text) {
        this.dataUrl = ''
        this.lastSignature = ''
        return
      }

      const size = this.normalizedSize
      const requestedMargin = Math.max(0, Math.min(Math.round(this.margin || 0), Math.floor(size / 2) - 1))
      const correctLevel = CORRECT_LEVEL_MAP[this.correctLevel] || String(this.correctLevel).toUpperCase()
      const signature = [this.text, size, requestedMargin, this.colorDark, this.colorLight, correctLevel].join('\u0000')

      if (signature === this.lastSignature) {
        return
      }

      try {
        const qrCode = QRCode.create(this.text, { errorCorrectionLevel: correctLevel })
        const moduleCount = qrCode.modules.size
        const availableSize = Math.max(moduleCount, size - requestedMargin * 2)
        const moduleSize = Math.max(1, Math.floor(availableSize / moduleCount))
        const qrSize = moduleCount * moduleSize
        const offset = Math.max(0, Math.floor((size - qrSize) / 2))
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')

        canvas.width = size
        canvas.height = size
        context.fillStyle = this.colorLight
        context.fillRect(0, 0, size, size)
        context.fillStyle = this.colorDark

        for (let row = 0; row < moduleCount; row++) {
          for (let column = 0; column < moduleCount; column++) {
            if (qrCode.modules.get(row, column)) {
              context.fillRect(offset + column * moduleSize, offset + row * moduleSize, moduleSize, moduleSize)
            }
          }
        }

        const dataUrl = canvas.toDataURL('image/png')
        this.lastSignature = signature
        this.dataUrl = dataUrl
        if (this.callback) {
          this.callback(dataUrl, this.qid)
        }
      } catch (error) {
        this.dataUrl = ''
        this.$emit('error', error)
        console.error('Failed to generate QR code', error)
      }
    }
  }
}
</script>

<style scoped>
.static-qr-code {
  display: inline-block;
  vertical-align: middle;
}
</style>
