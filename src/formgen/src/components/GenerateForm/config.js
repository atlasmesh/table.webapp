// 表单属性【右面板】
import { getBaseUrl } from '../../api/request'
import { allComponents as allExamComponents, examConf, getExamComponentsObj } from './examConfig'

export const formConf = {
  formRef: 'elForm',
  formModel: 'formData',
  size: 'mini',
  labelPosition: 'top',
  labelWidth: 100,
  formRules: 'rules',
  gutter: 20,
  disabled: false,
  span: 24,
  title: '<h3 style="text-align: center;" data-mce-style="text-align: center;">问卷名称</h3>',
  description:
    '<p style="text-align: center;" data-mce-style="text-align: center;">感谢您能抽出几分钟时间来参加本次表单填写，现在我们就马上开始吧！</p>',
  formBtns: true,
  unFocusedComponentBorder: true
}

// 基础组件 【基础组件】
export const basicComponents = [
  {
    // 组件的自定义配置
    typeId: 'INPUT',
    config: {
      label: '单行文本',
      labelWidth: null,
      showLabel: true,
      changeTag: true,
      tag: 't-input',
      tagIcon: 'input',
      defaultValue: undefined,
      required: true,
      span: 24,
      // 正则校验规则
      regList: [],
      prepend: '',
      append: '',
      // 数据类型
      dataType: {
        type: '',
        message: ''
      }
    },
    // 其余的为可直接写在组件标签上的属性
    placeholder: '请输入',
    style: { width: '100%' },
    clearable: true,
    'prefix-icon': '',
    'suffix-icon': '',
    minlength: null,
    maxlength: null,
    'show-word-limit': false,
    readonly: false,
    disabled: false,
    // 不允许重复数据
    notRepeat: false
  },
  {
    // 组件的自定义配置
    typeId: 'NUMBER',
    config: {
      label: '数字组件',
      labelWidth: null,
      showLabel: true,
      changeTag: true,
      tag: 't-number',
      tagIcon: 'number',
      defaultValue: undefined,
      required: true,
      span: 24,
      // 正则校验规则
      regList: []
    },
    // 其余的为可直接写在组件标签上的属性
    placeholder: '请输入',
    style: { width: '100%' },
    min: null,
    max: 100000000,
    step: 1,
    precision: null,
    disabled: false
  },
  {
    typeId: 'TEXTAREA',
    config: {
      label: '多行文本',
      labelWidth: null,
      showLabel: true,
      tag: 'el-input',
      tagIcon: 'textarea',
      defaultValue: undefined,
      required: true,
      span: 24,
      regList: [],
      changeTag: true
    },
    type: 'textarea',
    placeholder: '请输入',
    autosize: {
      minRows: 4,
      maxRows: 4
    },
    style: { width: '100%' },
    minlength: null,
    maxlength: null,
    'show-word-limit': false,
    readonly: false,
    disabled: false
  },
  {
    typeId: 'DATE',
    config: {
      label: '日期时间',
      tag: 't-date-time',
      tagIcon: 'date',
      defaultNowTime: false,
      defaultValue: null,
      showLabel: true,
      labelWidth: null,
      span: 24,
      required: true,
      regList: [],
      changeTag: true
    },
    placeholder: '请选择',
    type: 'date',
    style: { width: '100%' },
    disabled: false,
    clearable: true,
    format: 'yyyy-MM-dd',
    'value-format': 'yyyy-MM-dd',
    readonly: false
  },
  {
    typeId: 'RATE',
    config: {
      label: '评分组件',
      tag: 't-rate',
      tagIcon: 'rate',
      defaultValue: 0,
      span: 24,
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      regList: [],
      changeTag: true
    },
    style: {},
    max: 5,
    'allow-half': false,
    'show-text': false,
    'show-score': false,
    disabled: false
  },
  {
    typeId: 'UPLOAD',
    config: {
      label: '文件上传',
      tag: 't-upload',
      tagIcon: 'upload',
      defaultValue: null,
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      span: 24,
      showTip: false,
      buttonText: '点击上传',
      regList: [],
      changeTag: true,
      fileSize: 10,
      sizeUnit: 'MB'
    },
    action: `${getBaseUrl()}/form/file/upload/`,
    disabled: false,
    accept: '',
    name: 'file',
    'auto-upload': true,
    'list-type': 'text',
    limit: 2,
    multiple: false
  },
  {
    typeId: 'IMAGE_UPLOAD',
    config: {
      label: '图片上传',
      tag: 't-image-upload',
      tagIcon: 'image-upload',
      defaultValue: [],
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      span: 24,
      showTip: false,
      buttonText: '点击上传',
      regList: [],
      changeTag: true,
      fileSize: 10,
      sizeUnit: 'MB'
    },
    action: `${getBaseUrl()}/form/file/upload/`,
    disabled: false,
    accept: 'image/*',
    name: 'file',
    'auto-upload': true,
    limit: 2,
    multiple: false
  },
  {
    typeId: 'SORT',
    config: {
      label: '排序题型',
      tag: 't-sort',
      tagIcon: 'sort',
      defaultValue: [],
      span: 24,
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      regList: [],
      changeTag: true
    },
    sortList: [
      {
        value: 1,
        label: '排序1'
      },
      {
        value: 2,
        label: '排序2'
      }
    ],
    style: {}
  },
  {
    typeId: 'SLIDER',
    config: {
      label: '滑块组件',
      tag: 't-slider',
      tagIcon: 'slider',
      defaultValue: 0,
      span: 24,
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      regList: [],
      changeTag: true
    },
    style: {},
    max: 100,
    min: 0,
    step: 1
  },
  {
    typeId: 'HORIZONTAL_INPUT',
    config: {
      label: '横向填空',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'horizontal-input',
      showDefaultValue: false,
      tagIcon: 'fill-blank',
      required: true,
      span: 24,
      defaultValue: [],
      showRegList: false,
      regList: []
    },
    input: '请输入横向填空内容',
    placeholder: '请输入横向填空',
    style: { width: '100%' }
  }
]

// 选择组件
export const selectComponents = [
  {
    typeId: 'SELECT',
    config: {
      label: '下拉选择',
      showLabel: true,
      labelWidth: null,
      tag: 't-select',
      tagIcon: 'select',
      mobileTag: 'mobile-t-select',
      span: 24,
      required: true,
      regList: [],
      changeTag: true,
      // 0 静态数据  1 动态数据
      optionsType: 0,
      dynamicOptions: {
        url: '',
        dataPath: '',
        valueField: '',
        labelField: ''
      },
      options: [
        {
          label: '选项一',
          value: 1
        },
        {
          label: '选项二',
          value: 2
        }
      ]
    },
    placeholder: '请选择',
    style: { width: '100%' },
    clearable: true,
    disabled: false,
    filterable: false,
    multiple: false
  },
  {
    typeId: 'CASCADER',
    config: {
      label: '级联选择',
      url: '',
      method: 'get',
      dataKey: 'list',
      showLabel: true,
      labelWidth: null,
      tag: 't-cascader',
      tagIcon: 'cascader',
      defaultValue: [],
      // dataType: 'static',
      span: 24,
      required: true,
      regList: [],
      changeTag: true,
      // 0 静态数据  1 动态数据
      optionsType: 0,
      dynamicOptions: {
        url: '',
        dataPath: '',
        valueField: '',
        labelField: '',
        childrenField: ''
      },
      options: [
        {
          id: 1,
          value: 1,
          label: '选项1',
          children: [
            {
              id: 2,
              value: 2,
              label: '选项1-1'
            }
          ]
        }
      ]
    },
    placeholder: '请选择',
    style: { width: '100%' },
    props: {
      props: {
        multiple: false,
        label: 'label',
        value: 'value',
        children: 'children'
      }
    },
    'show-all-levels': true,
    disabled: false,
    clearable: true,
    filterable: false,
    separator: '/'
  },
  {
    typeId: 'RADIO',
    config: {
      label: '单选框组',
      labelWidth: null,
      showLabel: true,
      showRegList: false,
      tag: 't-radio-group',
      tagIcon: 'radio',
      changeTag: true,
      defaultValue: undefined,
      inline: true,
      span: 24,
      optionType: 'default',
      regList: [],
      required: true,
      border: false,
      // 其他是否必填
      otherRequired: true,
      // 显示投票结果
      showVoteResult: false,
      // 0 静态数据  1 动态数据
      optionsType: 0,
      dynamicOptions: {
        url: '',
        dataPath: '',
        valueField: '',
        labelField: ''
      },
      options: [
        {
          label: '选项一',
          value: 1,
          quotaSetting: null // 名额设置
        },
        {
          label: '选项二',
          value: 2,
          quotaSetting: null // 名额设置
        }
      ],
      quotaBlankWarning: '', // 剩余名额为0时，显示文案
      quotaCycleRule: 'fixed', // 选项名额重置 fixed：不重置 per_day：按天 per_week：按周
      hideQuota: false, // 选项名额为空时隐藏选项
      hideChoiceWhenQuotaEmpty: false, // 不向填表者展示选项名额剩余数字
      quotaRecoverable: true // 删除数据后，选项名额自动恢复
    },
    style: {},
    size: 'medium',
    disabled: false
  },
  {
    typeId: 'CHECKBOX',
    config: {
      label: '多选框组',
      tag: 't-checkbox-group',
      tagIcon: 'checkbox',
      defaultValue: [],
      span: 24,
      showLabel: true,
      inline: false,
      showRegList: false,
      labelWidth: null,
      optionType: 'default',
      required: true,
      regList: [],
      changeTag: true,
      border: false,
      // 其他是否必填
      otherRequired: true,
      // 显示投票结果
      showVoteResult: false,
      // 0 静态数据  1 动态数据
      optionsType: 0,
      dynamicOptions: {
        url: '',
        dataPath: '',
        valueField: '',
        labelField: ''
      },
      options: [
        {
          label: '选项一',
          value: 1,
          quotaSetting: null // 名额设置
        },
        {
          label: '选项二',
          value: 2,
          quotaSetting: null
        }
      ],
      exclusiveChoiceApiCodes: [], // 互斥选项
      withExclusiveChoice: false, // 是否开启互斥

      quotaBlankWarning: '', // 剩余名额为0时，显示文案
      quotaCycleRule: 'fixed', // 选项名额重置 fixed：不重置 per_day：按天 per_week：按周

      hideQuota: false, // 选项名额为空时隐藏选项
      hideChoiceWhenQuotaEmpty: false, // 不向填表者展示选项名额剩余数字
      quotaRecoverable: true // 删除数据后，选项名额自动恢复
    },
    style: {},
    size: 'medium',
    min: null,
    max: null,
    disabled: false
  },
  {
    typeId: 'IMAGE_SELECT',
    config: {
      label: '图片选择',
      showLabel: true,
      labelWidth: null,
      defaultValue: null,
      showDefaultValue: true,
      showRequired: true,
      showClearable: false,
      showRegList: false,
      // 显示投票结果
      showVoteResult: false,
      tag: 't-image-select',
      tagIcon: 'image-select',
      span: 24,
      required: true,
      regList: [],
      changeTag: true,
      options: [
        {
          label: '选项一',
          value: 1
        }
      ]
    },
    multiple: false,
    style: { width: '100%' }
  }
]

// 高阶组件 【左面板】
export const advancedComponents = [
  {
    typeId: 'SIGN_PAD',
    config: {
      label: '手写签名',
      defaultValue: '',
      showLabel: true,
      showDefaultValue: true,
      showRequired: true,
      showClearable: false,
      showRegList: false,
      tag: 'sign-pad',
      mobileTag: 'mobile-sign-pad',
      tagIcon: 'sign-pad',
      span: 24,
      required: true,
      regList: [],
      changeTag: false
    },
    color: '#000000',
    style: { width: '100%' },
    action: '/form/file/upload/'
  },
  {
    typeId: 'PROVINCE_CITY',
    config: {
      label: '省市联动',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'province-city',
      // 移动端组件
      mobileTag: 'mobile-province-city',
      tagIcon: 'city',
      defaultValue: undefined,
      required: true,
      span: 24,
      showRegList: false,
      requireDetailAddr: false,
      regList: []
    },
    placeholder: '请选择省市县',
    style: { width: '100%' }
  },
  {
    typeId: 'INPUT_MAP',
    config: {
      label: '地理位置',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      mobileTag: 'input-map',
      tag: 'input-map',
      tagIcon: 'map',
      defaultValue: undefined,
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    placeholder: '请选择位置',
    style: { width: '100%' },
    longAndLat: false
  },
  {
    typeId: 'PHONE_VERIFICATION',
    config: {
      label: '手机号验证',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'phone-verification',
      // mobileTag: 'mobile-phone-verification',
      tagIcon: 'mobile',
      defaultValue: undefined,
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    placeholder: '请完成',
    style: { width: '100%' }
  },
  {
    typeId: 'NPS',
    config: {
      label: 'NPS组件',
      tag: 't-nps',
      tagIcon: 'nps',
      defaultValue: 0,
      span: 24,
      showLabel: true,
      showRegList: false,
      labelWidth: null,
      required: true,
      regList: [],
      changeTag: true
    },
    table: {
      copyWriting: {
        max: '非常满意',
        min: '非常不满意'
      },
      level: 10
    },
    style: {},
    'allow-half': false,
    'show-text': false,
    'show-score': false,
    disabled: false
  },
  {
    typeId: 'SUB_FORM',
    config: {
      label: '子表单',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-sub-form',
      mobileTag: 'mobile-t-sub-form',
      tagIcon: 'sub-form',
      defaultValue: [],
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    childList: [],
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'OCR',
    config: {
      label: '文字识别',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-ocr',
      tagIcon: 'ocr',
      defaultValue: [],
      required: false,
      span: 24,
      showRegList: false,
      regList: []
    },
    ocrType: 'GENERAL',
    // 识别字段和表单映射规则
    fieldMapping: {},
    placeholder: '',
    style: { width: '100%' }
  },
  {
    // 组件的自定义配置
    typeId: 'SCAN',
    config: {
      label: '扫码录入',
      labelWidth: null,
      showLabel: true,
      changeTag: true,
      tag: 't-scan',
      tagIcon: 'scan',
      defaultValue: undefined,
      required: true,
      span: 24,
      // 正则校验规则
      regList: []
    },
    // 其余的为可直接写在组件标签上的属性
    placeholder: '请扫描录入',
    style: { width: '100%' },
    clearable: true,
    // 开启截取
    openCut: false,
    // 截取开始位置
    cutStart: 0,
    // 截取结束位置
    cutEnd: 0
  },
  {
    typeId: 'RANDOM_NUMBER',
    config: {
      label: '随机编号',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-random-number',
      tagIcon: 'random-number',
      showDefaultValue: false,
      defaultValue: [],
      required: false,
      span: 24,
      showRegList: false,
      regList: [],
      hideType: true
    },
    rules: [{ type: 'RAND_NUMBER', label: '随机数字', length: 5 }],
    // 提交后可见
    submitVisible: true,
    style: { width: '100%' }
  },
  {
    typeId: 'FUNCTION_CALC',
    config: {
      label: '函数计算',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-fun-calc',
      tagIcon: 'fx',
      showDefaultValue: false,
      defaultValue: '',
      required: false,
      span: 24,
      showRegList: false,
      regList: []
    },
    readonly: false,
    calcFormula: '',
    'prefix-icon': '',
    style: { width: '100%' }
  },
  {
    typeId: 'GOODS_SELECT',
    config: {
      label: '商品',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-goods',
      tagIcon: 'goods',
      span: 24,
      showDefaultValue: false,
      defaultValue: [],
      showRequired: true,
      required: true,
      showRegList: false,
      regList: []
    },
    // 显示库存
    showInventory: true,
    goodsList: [
      {
        id: 1,
        imgList: [],
        goodsName: '商品1',
        description: '',
        price: 100,
        count: 1,
        inventory: 100
      }
    ],
    style: { width: '100%' }
  },
  {
    // 组件的自定义配置
    typeId: 'CONFIRMATION_CODE',
    config: {
      label: '核销码',
      labelWidth: null,
      showLabel: true,
      changeTag: true,
      tag: 'confirmation-code',
      tagIcon: 'verificationCode',
      defaultValue: undefined,
      required: true,
      span: 24,
      hideType: true
    },
    //有效期类型
    validityType: 'DEFINITE_DATE',
    // 固定时间
    definiteDate: null,
    // 有效天数
    dynamicDay: null,
    displayText: '',
    reConfirm: true,
    confirmationCodeType: 'BAR_CODE'
  },
  {
    // 组件的自定义配置
    typeId: 'FACE_IDENTIFY',
    config: {
      label: '人脸验证',
      labelWidth: null,
      showLabel: true,
      changeTag: true,
      tag: 'face-identify',
      tagIcon: 'face',
      defaultValue: {},
      required: true,
      span: 24
    }
  }
]

// 预约组件 【左面板】
export const reseverComponents = [
  {
    typeId: 'RESERVE_DAY',
    config: {
      label: '预约日期',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-reserve',
      tagIcon: 'reserve',
      showDefaultValue: false,
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    reserveProjectList: [
      {
        id: 1,
        name: '项目一',
        // 每周预约名额
        quotaWeek: {
          // 周日到周六
          0: null,
          1: null,
          2: null,
          3: null,
          4: null,
          5: null,
          6: null
        },
        // 预约时间范围 1:长期预约 2.限时预约
        reserveDateRangeType: 1,
        // 预约时间范围
        reserveDateRange: [],
        // 开放预约的星期几
        openWeekDays: [0, 1, 2, 3, 4, 5, 6]
      }
    ],
    style: { width: '100%' }
  },
  {
    typeId: 'RESERVE_TIME_RANGE',
    config: {
      label: '预约时段',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-reserve-time-range',
      tagIcon: 'reserve-time',
      showDefaultValue: false,
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    reserveProjectList: [
      {
        id: 1,
        name: '项目一',
        timeRangeList: [],
        // 预约时间范围 1:长期预约 2.限时预约
        reserveDateRangeType: 1,
        // 预约时间范围
        reserveDateRange: [],
        // 开放预约的星期几
        openWeekDays: [0, 1, 2, 3, 4, 5, 6]
      }
    ],
    style: { width: '100%' }
  }
]

// 矩阵组件 【左面板】
export const matrixComponents = [
  {
    typeId: 'MATRIX_INPUT',
    config: {
      label: '矩阵填空',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'matrix-input',
      mobileTag: 'mobile-matrix-input',
      tagIcon: 'Matrix-filling',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        },
        {
          label: '矩阵行3',
          id: 3
        }
      ],
      columns: [
        {
          label: '填空1',
          id: 1
        },
        {
          label: '填空2',
          id: 2
        },
        {
          label: '填空3',
          id: 3
        }
      ]
    },
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'MATRIX_SELECT',
    config: {
      label: '矩阵选择',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'matrix-select',
      mobileTag: 'mobile-matrix-select',
      tagIcon: 'multiple-fill-blank',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        },
        {
          label: '矩阵行3',
          id: 3
        }
      ],
      columns: [
        {
          label: '选项1',
          id: 1
        },
        {
          label: '选项2',
          id: 2
        },
        {
          label: '选项3',
          id: 3
        }
      ]
    },
    multiple: false,
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'MATRIX_SCALE',
    config: {
      label: '矩阵量表',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'matrix-scale',
      mobileTag: 'mobile-matrix-scale',
      tagIcon: 'oil-table-chart',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        },
        {
          label: '矩阵行3',
          id: 3
        }
      ],
      copyWriting: {
        max: '非常不满意',
        min: '非常满意'
      },
      level: 5
    },
    icon: 'tduck-star',
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'MATRIX_SLIDER',
    config: {
      label: '矩阵滑块',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'matrix-slider',
      mobileTag: 'mobile-matrix-slider',
      tagIcon: 'matrix-slider',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        },
        {
          label: '矩阵行3',
          id: 3
        }
      ]
    },
    min: 1,
    max: 10,
    unit: '',
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'MATRIX_DROPDOWN',
    config: {
      label: '矩阵下拉',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'matrix-dropdown',
      mobileTag: 'mobile-matrix-dropdown',
      tagIcon: 'matrix-dropdown',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        },
        {
          label: '矩阵行3',
          id: 3
        }
      ],
      columns: [
        {
          label: '选项1',
          id: 1
        },
        {
          label: '选项2',
          id: 2
        },
        {
          label: '选项3',
          id: 3
        }
      ]
    },
    options: [
      {
        label: '选项一',
        score: 1
      },
      {
        label: '选项二',
        score: 2
      }
    ],
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'TABLE_SELECT',
    config: {
      label: '表格选择',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 'table-select',
      mobileTag: 'mobile-table-select',
      tagIcon: 'table-select',
      defaultValue: {},
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    table: {
      rows: [
        {
          label: '矩阵行1',
          id: 1
        },
        {
          label: '矩阵行2',
          id: 2
        }
      ],
      columns: [
        {
          label: '矩阵列1',
          id: 1
        },
        {
          label: '矩阵列2',
          id: 2
        }
      ]
    },
    currentRowAndCol: {
      rowIndex: 0,
      colIndex: 0,
      type: 'RADIO'
    },
    tableOptions: [
      [
        {
          type: 'RADIO',
          options: [
            { label: '选项一', score: 1 },
            { label: '选项二', score: 2 }
          ]
        },
        {
          type: 'RADIO',
          options: [
            { label: '选项一', score: 1 },
            { label: '选项二', score: 2 }
          ]
        }
      ],
      [
        {
          type: 'RADIO',
          options: [
            { label: '选项一', score: 1 },
            { label: '选项二', score: 2 }
          ]
        },
        {
          type: 'RADIO',
          options: [
            { label: '选项一', score: 1 },
            { label: '选项二', score: 2 }
          ]
        }
      ]
    ],
    firstColName: '',
    placeholder: '',
    style: { width: '100%' }
  }
]

// 排版组件 【左面板】
export const composeComponents = [
  {
    typeId: 'PAGINATION',
    config: {
      label: '分页组件',
      defaultValue: '分页',
      displayType: true,
      showLabel: false,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 'form-pagination',
      tagIcon: 'page',
      span: 24,
      required: false,
      regList: [],
      changeTag: false
    },
    prev: true,
    currPage: true,
    totalPage: true,
    currPageNum: 1,
    totalPageNum: 1,
    style: { width: '100%' }
  },
  {
    typeId: 'DIVIDER',
    config: {
      label: '分割线',
      defaultValue: '',
      displayType: true,
      showLabel: false,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 't-divider',
      tagIcon: 'divider',
      span: 24,
      required: false,
      regList: [],
      changeTag: false
    },
    color: '#dcdfe6',
    content: '',
    style: { width: '100%' }
  },
  {
    typeId: 'BUTTON',
    config: {
      label: '按钮组件',
      defaultValue: '',
      displayType: true,
      showLabel: false,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 't-button',
      tagIcon: 'button-assembly',
      span: 24,
      required: false,
      regList: [],
      changeTag: false,
      width: '20',
      buttonFunction: 'drop'
    },
    icon: 'el-icon-link',
    arrange: 'left',
    content: '点击跳转',
    style: { width: '100%' }
  },
  {
    typeId: 'IMAGE',
    config: {
      label: '图片展示',
      showLabel: false,
      displayType: true,
      labelWidth: null,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 't-image',
      tagIcon: 'image',
      span: 24,
      required: false,
      regList: [],
      changeTag: true,
      error: 'image'
    },
    style: { width: '100%' },
    src: '',
    fit: 'contain',
    alt: ''
  },
  {
    typeId: 'IMAGE_CAROUSEL',
    config: {
      label: '图片轮播',
      showLabel: false,
      displayType: true,
      imageFit: 'contain',
      height: 300,
      labelWidth: null,
      defaultValue: null,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 't-image-carousel',
      tagIcon: 'image-carousel',
      span: 24,
      required: false,
      regList: [],
      changeTag: true,
      options: [
        {
          label: '文字',
          image: ''
        }
      ]
    },
    style: { width: '100%' }
  },
  {
    typeId: 'DESC_TEXT',
    config: {
      label: '文字描述',
      defaultValue: '',
      displayType: true,
      showDefaultValue: false,
      showRequired: false,
      showClearable: false,
      showRegList: false,
      tag: 'desc-text',
      tagIcon: 'rich-text',
      span: 24,
      required: false,
      regList: [],
      changeTag: false
    },
    content: '描述文字',
    style: { width: '100%' }
  }
]

// 人员组织 【左面板】
export const deptComponents = [
  {
    typeId: 'USER_SELECT',
    config: {
      label: '员工选择',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-user-select',
      tagIcon: 'user-select',
      defaultValue: [],
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    placeholder: '',
    style: { width: '100%' }
  },
  {
    typeId: 'DEPT_SELECT',
    config: {
      label: '部门选择',
      labelWidth: null,
      showLabel: true,
      changeTag: false,
      tag: 't-dept-select',
      tagIcon: 'dept-select',
      defaultValue: [],
      required: true,
      span: 24,
      showRegList: false,
      regList: []
    },
    placeholder: '',
    style: { width: '100%' }
  }
]

export const allComponents = [
  {
    title: '基础组件',
    list: basicComponents
  },
  {
    title: '选择组件',
    list: selectComponents
  },
  {
    title: '进阶组件',
    list: advancedComponents
  },
  {
    title: '预约组件',
    list: reseverComponents
  },
  {
    title: '矩阵组件',
    list: matrixComponents
  },
  {
    title: '排版组件',
    list: composeComponents
  },
  {
    title: '人员组织',
    list: deptComponents
  }
]
export default {
  allComponents
}

export let componentsObj = null

export function getAllComponents(type = 1) {
  if (type === 4) {
    return allExamComponents
  }
  return allComponents
}

export function getFormConfig(type = 1) {
  if (type === 4) {
    return examConf
  }
  return formConf
}

export function getComponentsObj(type = 1) {
  if (type === 4) {
    return getExamComponentsObj()
  }
  return getComponentsObj1()
}

export function getComponentsObj1() {
  if (!componentsObj) {
    initComponentsObj()
  }
  return componentsObj
}

function initComponentsObj() {
  componentsObj = {}
  allComponents.forEach((comps) => {
    comps.list.forEach((item) => {
      componentsObj[item.typeId] = item
    })
  })
}
