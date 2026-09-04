<template>
  <div>
    <textarea v-if="!inline" :id="tinymceId" style="visibility: hidden" />
    <!--    内联模式-->
    <div v-else :id="`${tinymceId}inline`" />
    <field-select-dialog ref="fieldSelectDialog" :formItemId="formItemId" @submit="handleInsertContent" />
  </div>
</template>

<script>
import { inlineToolbar, plugins, toolbar } from './config'
import { ACCESS_TOKEN, ACCESS_TOKEN_NAME } from '../../api/request'
import loadTinymce from '../../utils/loadTinymce'
import _ from 'lodash'
import FieldSelectDialog from '@/formgen/src/components/tinymce/FieldSelectDialog.vue'
import { bindEditor, uploadEditorFile, uploadHeaders } from '../../utils/editor-support'

let num = 1

export default {
  name: 'FormTinymce',
  components: { FieldSelectDialog },
  props: {
    id: {
      type: String,
      default: () => {
        num === 10000 && (num = 1)
        return `tinymce${+new Date()}${num++}`
      }
    },
    value: {
      default: ''
    },
    toolbar: [],
    // 内联模式
    inline: {
      default: false
    },
    formItemId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tinymceId: this.id,
      showFieldSelect: false,
      editor: null
    }
  },
  mounted() {
    this._editorDisposed = false
    const headers = () => uploadHeaders(localStorage.getItem(ACCESS_TOKEN), localStorage.getItem(ACCESS_TOKEN_NAME))
    const uploadUrl = `${process.env.VUE_APP_API_ROOT}/user/file/upload`
    // eslint-disable-next-line global-require
    let finalToolbar = []
    if (this.inline) {
      finalToolbar = this.toolbar ? this.toolbar : inlineToolbar
    } else {
      finalToolbar = this.toolbar ? this.toolbar : toolbar
    }
    let that = this
    let conf = {
      selector: `#${this.tinymceId}${this.inline ? 'inline' : ''}`,
      language: 'zh_CN',
      menubar: 'false',
      icons: 'tduck',
      skin: 'tduck',
      // skin_url: "/tinymce/skins/ui/tduck",
      // content_css: "/tinymce/skins/content/tduck",
      cache_suffix: '?v=0.0.3',
      plugins,
      inline: this.inline,
      toolbar: finalToolbar,
      entity_encoding: 'row', // 所有字符都将以非实体形式保存，避免出现部分符号变成 html 编码
      toolbar_mode: 'sliding',
      height: 200,
      //div[*] 表示允许 <div> 标签以及所有的属性。
      extended_valid_elements: 'formvariable[*]',
      custom_elements: 'formvariable[*]',
      content_css: '/tinymce/skins/editor.css',
      fontsize_formats: '11px 12px 14px 16px 18px 24px 36px 48px',
      branding: false,
      object_resizing: false,
      end_container_on_empty_block: true,
      powerpaste_word_import: 'clean',
      code_dialog_height: 450,
      code_dialog_width: 1000,
      advlist_bullet_styles: 'square',
      advlist_number_styles: 'default',
      default_link_target: '_blank',
      link_title: false,
      statusbar: false,
      // image_dimensions: false, // 禁用输入图片宽高
      // content_style: "img {max-width:100%;}",
      nonbreaking_force_tab: true,
      images_upload_handler(blobInfo, succFun, failFun) {
        uploadEditorFile(blobInfo.blob(), { url: uploadUrl, headers: headers() }, succFun, failFun)
      },
      file_picker_callback: function (cb, value, meta) {
        //以下是原生上传文件
        let input = document.createElement('input')
        input.setAttribute('type', 'file')
        input.onchange = function () {
          const file = input.files[0]
          if (!file || that._editorDisposed) return
          uploadEditorFile(
            file,
            { url: uploadUrl, headers: headers() },
            (url) => {
              if (!that._editorDisposed) cb(url, { text: file.name })
            },
            (message) => {
              if (!that._editorDisposed) that.$message.error(message)
            }
          )
        }
        input.click()
      }
    }
    loadTinymce((tinymce) => {
      if (!tinymce || this._editorDisposed) return
      conf = Object.assign(conf, this.$attrs)
      conf.init_instance_callback = (editor) => {
        if (this._editorDisposed) return editor.remove()
        this.editor = editor
        this._unbindEditor = bindEditor(this, editor, true)
      }
      conf.setup = (editor) => {
        // 注册一个工具栏按钮名称
        editor.ui.registry.addButton('formvariable', {
          text: '',
          icon: 'formvariable',
          tooltip: '引用题目',
          onAction: function () {
            that.showFieldSelectDialog()
          }
        })
      }
      Promise.resolve()
        .then(() => {
          if (!this._editorDisposed) return tinymce.init(conf)
        })
        .catch(() => {
          if (!this._editorDisposed) this.$message.error('富文本初始化失败，请刷新重试')
        })
    })
    // 监听页面滚动事件
    this._onEditorScroll = _.throttle(() => {
      if (this.inline && this.editor && !this._editorDisposed) {
        const element = this.editor.getElement()
        if (element) element.blur()
      }
    }, 100)
    window.addEventListener('scroll', this._onEditorScroll, true)
  },
  beforeDestroy() {
    this._editorDisposed = true
    window.removeEventListener('scroll', this._onEditorScroll, true)
    if (this._onEditorScroll) this._onEditorScroll.cancel()
    if (this._unbindEditor) this._unbindEditor()
    this.destroyTinymce()
  },
  methods: {
    handleInsertContent(content) {
      if (this.editor && !this._editorDisposed) this.editor.insertContent(content)
    },
    showFieldSelectDialog() {
      this.showFieldSelect = true
      this.$nextTick(() => {
        this.$refs.fieldSelectDialog.open()
      })
    },
    destroyTinymce() {
      if (!window.tinymce) return
      const tinymceInstance = window.tinymce.get(`${this.tinymceId}${this.inline ? 'inline' : ''}`)
      if (tinymceInstance) {
        tinymceInstance.destroy()
      }
      this.editor = null
    }
  }
}
</script>
<style>
/* 在el-dialog中tinymce z-index 被太小而被遮挡时要加这两句 */
.tox-tinymce-aux {
  z-index: 99999 !important;
}

.tinymce.ui.FloatPanel {
  z-index: 99;
}
</style>
