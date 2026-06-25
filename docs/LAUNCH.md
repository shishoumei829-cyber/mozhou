# 墨舟 · 真上架准备清单

本文档说明如何把 TimeWalker（墨舟）从「可演示」推进到「可合规上线」。代码侧已具备：**服务端 OAuth 回调、会话 Cookie、AI 代理、游客登录、注销账号、扩展隐私政策**。

## 一、部署架构（推荐 Vercel）

1. 将仓库连接 Vercel，Framework Preset 选 **Vite**。
2. 在 Vercel **Environment Variables** 配置下方「服务端变量」（不要写入 `VITE_DEEPSEEK_API_KEY` 等前端变量用于生产）。
3. 绑定已 **ICP 备案** 的域名，并设置 `SITE_URL=https://你的域名`。
4. 部署后验证：
   - `GET https://你的域名/api/health` → `{ "ok": true }`
   - `GET https://你的域名/api/auth/config` → 显示 `wechat` / `qq` 是否已配置

本地开发：`npm run dev` 会通过 Vite 插件挂载与生产相同的 `/api/*` 路由（读取根目录 `.env`）。

## 二、环境变量

### 服务端（必填 / 强烈建议）

| 变量 | 说明 |
|------|------|
| `AUTH_JWT_SECRET` | ≥16 字符随机串，用于登录 Cookie，**生产必填** |
| `SITE_URL` | 站点根 URL，如 `https://mozhou.example.com`（OAuth 回调依赖） |
| `DEEPSEEK_API_KEY` | AI 解读（或改用 Gemini，见下） |
| `AI_PROVIDER` | `deepseek` 或 `gemini` |

### 微信登录（网站应用 · 微信开放平台）

| 变量 | 说明 |
|------|------|
| `WECHAT_APP_ID` | 开放平台 AppID |
| `WECHAT_APP_SECRET` | AppSecret |

**授权回调域**：在开放平台配置为你的域名；**回调 URL** 填：

`https://你的域名/api/auth/wechat/callback`

申请路径：[微信开放平台](https://open.weixin.qq.com/) → 网站应用 → 微信登录。

### QQ 登录（QQ 互联）

| 变量 | 说明 |
|------|------|
| `QQ_APP_ID` | App ID |
| `QQ_APP_KEY` | App Key |

**回调地址**：

`https://你的域名/api/auth/qq/callback`

申请路径：[QQ 互联](https://connect.qq.com/)。

### 前端（仅地图等必须暴露的 Key）

| 变量 | 说明 |
|------|------|
| `VITE_AMAP_KEY` | 高德 Web JS Key（控制台配置 Referer 白名单） |
| `VITE_AMAP_SECURITY_CODE` | 高德安全密钥 |
| `VITE_ICP_NUMBER` | 备案号展示，如 `京ICP备xxxx号` |
| `VITE_FEEDBACK_MAILTO` | 反馈邮箱 `mailto:xxx@example.com` |

**生产请勿设置** `VITE_DEEPSEEK_API_KEY`（AI 走 `/api/chat`）。

## 三、合规与商店材料

### 已完成（代码内）

- [x] 隐私政策（含第三方 SDK 表）
- [x] 用户协议（含免费、账号说明）
- [x] 首次隐私同意门
- [x] 退出登录 / 注销账号（清本地 + 清服务端会话）
- [x] 意见反馈入口（需配置邮箱）

### 你仍需准备（运营 / 资质）

- [ ] **ICP 备案**（国内网站/应用上架常见要求）
- [ ] **软件著作权**（部分安卓商店）
- [ ] 应用商店开发者账号（Apple / 华为 / 小米等）
- [ ] **原生壳**（若上架应用商店）：PWA 需 Capacitor / TWA 等包装，并配置 Universal Links / 应用签名
- [ ] 高德、AI 服务商的**商用协议**与配额
- [ ] 微信/QQ 应用审核通过（应用名称、图标、隐私政策 URL）
- [ ] 年龄分级、截图、描述文案、测试账号（审核用）

### 苹果 / 安卓注意

- 登录页必须使用**真实**微信/QQ SDK 或 OAuth，不得保留「假登录」；未配置时仅显示游客。
- 提供**删除账号**入口（已在「我的」）。
- 隐私政策 URL 需可公网访问（部署后的 `/` 同域即可，或单独静态页）。

## 四、安全提醒

- 若曾将 `.env` 提交到 Git，请**立即轮换**高德、DeepSeek、微信、QQ 等全部密钥。
- 参阅仓库根目录 `SECURITY.md`。

## 五、费用参考（非官方，仅供预算）

| 项目 | 大致费用 |
|------|----------|
| 微信开放平台认证 | 约 ¥300/年（若需企业认证） |
| QQ 互联 | 注册免费 |
| 域名 + 备案 | 域名约 ¥50+/年；备案通常免费 |
| Vercel / 服务器 | 有免费档；流量大可升级 |
| Apple Developer | $99/年 |
| 国内安卓商店 | 各平台不等，部分免费 |

OAuth **本身不按次收费**。
