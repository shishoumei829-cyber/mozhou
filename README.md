# TimeWalker - 时空导游（墨舟）

探索城市历史与文化的移动应用 · **完全免费**，支持微信 / QQ 登录（需服务端配置）与游客模式。

## 功能特性

- **周边探索** - 发现附近的历史遗迹和文化景点
- **AI 解读** - 服务端代理调用 DeepSeek / Gemini（密钥不落前端）
- **路线规划** - 智能规划游览路线
- **离线支持** - PWA，离线可访问缓存
- **多语言** - 中文 / English
- **账号** - 微信 / QQ OAuth、游客、退出与注销

## 技术栈

- React + Vite + PWA
- 高德地图 JS API
- Vercel Serverless `/api/*`（OAuth、会话、AI）

## 快速开始

```bash
npm install
cp .env.example .env
# 编辑 .env：至少 AUTH_JWT_SECRET、DEEPSEEK_API_KEY、高德 VITE_* 
npm run dev
```

访问 http://localhost:3000 。未配置微信/QQ 时，登录页仅显示「游客继续」。

## 生产部署与上架

详见 **[docs/LAUNCH.md](docs/LAUNCH.md)**（环境变量、微信/QQ 回调 URL、ICP、应用商店清单）。

安全说明见 **[SECURITY.md](SECURITY.md)**。

## 项目结构

```
api/[...path].js    # Vercel 统一 API 入口
lib/                # OAuth、会话、AI 逻辑（开发与生产共用）
src/                # React 应用
docs/LAUNCH.md      # 上架清单
```

## License

MIT
