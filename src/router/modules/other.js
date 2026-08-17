export default [
  {
    path: '/syncData',
    component: (resolve) => require(['@/views/system/ops/syncData.vue'], resolve),
    name: '数据同步工具',
    meta: { title: '数据同步工具', icon: 'iconfont icon-shouye ', isHide: false, isKeepAlive: false, isAffix: false }
  },
  {
    path: '/license',
    component: (resolve) => require(['@/views/system/ops/license.vue'], resolve),
    name: '授权',
    meta: {
      title: '授权中心',
      requireLogin: false,
      icon: 'iconfont icon-shouye ',
      isHide: false,
      isKeepAlive: false,
      isAffix: false
    }
  }
]
