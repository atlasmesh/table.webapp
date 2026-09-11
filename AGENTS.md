# Table Webapp 工程入口

本仓库与 `D:/wwwroot/table.server` 属于同一产品。开始修改前必须读取：

1. `D:/wwwroot/table.server/AGENTS.md`
2. `D:/wwwroot/table.server/docs/ENGINEERING_INDEX.md`
3. `D:/wwwroot/table.server/docs/WORKLOG.md`
4. 当前需求对应的 `D:/wwwroot/table.server/docs/changes/REQ-*.md`

前端专属规则：

- API 层只描述 HTTP 契约；页面不得自行拼接租户、权限、金额或持久化状态机。
- 共享组件不得读取具体业务 store 或偷偷吞掉错误；无数据、加载中、拒绝、失败必须区分。
- 禁止默认代理到生产域名，禁止为了旧响应结构永久保留双分支；兼容必须有获批变更卡和删除日期。
- 超过约 500 行的页面新增功能前先评估拆分 composable/service/子组件；按业务能力拆分，不按代码片段机械拆分。
- 修改后运行相关 Node 测试、ESLint 和生产构建；按根 `AGENTS.md` 要求确认本地 8888 实际加载新代码。
- 工程状态、证据结论和用户文档统一使用简体中文；代码标识、HTTP 字段和第三方专有名词保留原文。
- 编码和换行遵循本仓库 `.editorconfig`、`.gitattributes`；不得用全库格式化混入业务变更。
