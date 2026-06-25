# 安全说明

## 密钥存放

| 类型 | 存放位置 | 切勿 |
|------|----------|------|
| DeepSeek / Gemini | 服务端环境变量 `DEEPSEEK_API_KEY` / `GEMINI_API_KEY` | 写入 `VITE_*` 或提交 Git |
| 微信 / QQ | `WECHAT_APP_*` / `QQ_APP_*` | 暴露到前端 |
| 会话 | `AUTH_JWT_SECRET` | 使用弱口令或提交 Git |
| 高德 Web | `VITE_AMAP_KEY`（前端必需） | 在控制台不配置 Referer 限制 |

生产构建下，AI 请求仅走 `/api/chat`，前端不会回退到直连 DeepSeek。

## 若 `.env` 曾泄露

1. 在 [高德控制台](https://console.amap.com/) 轮换 Key 并收紧 Referer。
2. 在 DeepSeek / Gemini 控制台作废旧 Key。
3. 在微信开放平台、QQ 互联重置 AppSecret。
4. 重新生成 `AUTH_JWT_SECRET`（会使所有用户需重新登录）。

## 报告问题

通过应用内「意见反馈」或仓库 Issue 联系维护者（请勿在 Issue 中粘贴真实密钥）。
