# 北海 · 单人日用计划

目标：**你在北海出门时，墨舟是唯一会打开的工具**——主路径稳定、文案像本地朋友、界面有连贯动效。

## 阶段 A · 可靠（当前优先）

- [x] 默认城市 / 坐标改为北海
- [x] AI 提示词重写（禁套话 + 北海口吻 + 好坏示例）
- [x] 缓存版本 bump（旧烂文案失效）
- [x] GSAP 全页动效（探索 / 发现 / 详情 / 我的 / 登录 / 子页 / 底栏 / 弹层抽屉）
- [ ] 按 `PERSONAL-QA.md` 在北海实地或模拟 GPS 跑通 13 条
- [ ] 修复 QA 清单里发现的 bug（逐项清零）

## 阶段 B · 北海不简陋（内容）

- [ ] 精选 20 个 POI（老街、侨港、银滩、冠头岭等）人工过一遍 AI 简报
- [ ] 错的写进 `src/constants/beihaiCurated.js` 固定要点（可选）
- [ ] 2～3 条手工步行路线（不依赖算法）

## 阶段 C · 以后再说

- 多城扩展、上架、OAuth 真配置、社交

## AI 文案怎么做的（摘要）

| 层 | 文件 | 作用 |
|----|------|------|
| 用户目的 / 兴趣 | `contentBrief.js` + `userProfile.js` | 决定 headline 角度 |
| 城市口吻 | `cityVoice.js` | 北海：骑楼、侨港、腥咸、南珠… |
| 禁词 + 示例 | `contentBrief.js` | 禁止「底蕴深厚」类套话 |
| 温度 | `poiService.js` | short 0.55 / detailed 0.68 |

**拉不开差距的常见原因**：旧缓存未清、目的/兴趣没设、景点不在北海口吻匹配范围。  
清除本地数据或等 `ENRICH_CACHE_VERSION=5` 后重新打开详情即可刷新。

## 动效（GSAP）

| 模块 | 文件 |
|------|------|
| 工具函数 | `src/animations/inkMotion.js` |
| 页面 hook | `src/hooks/useInkPageMotion.js` |
| 弹层 hook | `src/hooks/useInkOverlayMotion.js` |
| 启用标记 | `main.jsx` → `html.ink-gsap` |

覆盖：探索、发现、详情、我的、登录、雅藏/足迹、启动页、搜索、分享、附近、路线、隐私/条款、同意门、确认框、回响弹层、快捷方式引导。

尊重 `prefers-reduced-motion`：系统开启减少动效时，GSAP 函数直接跳过。
