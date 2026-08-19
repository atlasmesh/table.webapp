# Cloudflare Workers 自动部署

本项目已经配置为一个 Workers Static Assets 应用：

- Vue 构建产物位于 `dist/`。
- 页面刷新时使用 SPA 回退，不会出现 404。
- 浏览器继续请求同域的 `/tduck-api`。
- Worker 将 `/tduck-api`（包括上传和 WebSocket 请求）代理到 `https://apitive.onwno.com`。

## 连接 Git 仓库

把整个 `table.webapp` 仓库上传到 GitHub 或 GitLab 后，在 Cloudflare 控制台进入 **Workers & Pages**，导入该仓库，并填写：

| 项目 | 值 |
| --- | --- |
| 项目名称 | `table-webapp` |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Cloudflare 会自动安装 `package-lock.json` 中锁定的依赖。以后每次推送到 `main` 都会重新构建并部署。

## 变量

`API_ORIGIN` 已经写入 `wrangler.jsonc`，无需在控制台重复添加：

```text
API_ORIGIN=https://apitive.onwno.com
```

它不是密码。Cloudflare Tunnel token、数据库密码和 Redis 密码只能保存在 VPS，不能添加到前端仓库或 Worker 变量中。

前端域名不能与 `apitive.onwno.com` 相同，否则代理会循环。部署成功后，在 Worker 的 **Settings > Domains & Routes** 中为前端绑定另一个域名，例如 `table.xykexue.com`。

## 本地检查和手动部署

```bash
npm ci
npm run build
npm run deploy:dry
```

需要从本机直接部署时，先运行 `npx wrangler login`，再执行：

```bash
npm run deploy
```
