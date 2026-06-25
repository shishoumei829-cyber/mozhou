import React from 'react'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

const Privacy = ({ language, onClose }) => {
  const buildDate = typeof __APP_BUILD_DATE__ !== 'undefined' ? __APP_BUILD_DATE__ : ''
  const rootRef = useInkOverlayMotion(true, [language])

  return (
    <div className="legal-overlay" ref={rootRef} onClick={onClose}>
      <div className="legal-content" data-ink-panel onClick={(e) => e.stopPropagation()}>
        <div className="legal-header" data-ink-item>
          <h2>{language === 'en' ? 'Privacy Policy' : '隐私政策'}</h2>
          <button type="button" className="legal-close" onClick={onClose}>×</button>
        </div>
        <div className="legal-body">
          {language === 'zh' ? (
            <>
              <h3>概述</h3>
              <p>
                墨舟（MoZhou）是一款帮助您探索城市历史与文化景点的应用。我们重视您的个人信息保护，并遵守适用法律法规（包括《个人信息保护法》）。
              </p>
              <h3>我们收集的信息</h3>
              <ul>
                <li><strong>账号信息（可选）</strong>：若您使用微信或 QQ 登录，我们通过 OAuth 获取开放平台提供的昵称、头像、OpenID（由服务端签发会话，不向前端暴露密钥）。</li>
                <li><strong>游客模式</strong>：可不绑定第三方账号，仅在设备本地保存数据。</li>
                <li><strong>位置信息</strong>：用于附近景点与地图展示，可在系统设置中关闭。</li>
                <li><strong>本地数据</strong>：访问记录、收藏、偏好设置、部分景点解读缓存保存在您的设备。</li>
                <li><strong>AI 解读请求</strong>：为生成景点说明，服务端会向所配置的 AI 服务发送景点名称、地址摘要等文本（不含精确轨迹出售用途）。</li>
              </ul>
              <h3>第三方 SDK / 服务</h3>
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>服务</th>
                    <th>用途</th>
                    <th>可能处理的信息</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>高德地图</td>
                    <td>地图、POI、路线</td>
                    <td>位置、搜索关键词</td>
                  </tr>
                  <tr>
                    <td>微信开放平台</td>
                    <td>登录（可选）</td>
                    <td>昵称、头像、OpenID</td>
                  </tr>
                  <tr>
                    <td>QQ 互联</td>
                    <td>登录（可选）</td>
                    <td>昵称、头像、OpenID</td>
                  </tr>
                  <tr>
                    <td>DeepSeek / Gemini 等</td>
                    <td>AI 景点解读</td>
                    <td>景点相关文本</td>
                  </tr>
                  <tr>
                    <td>Unsplash（可选）</td>
                    <td>配图</td>
                    <td>搜索关键词</td>
                  </tr>
                </tbody>
              </table>
              <h3>存储与保留</h3>
              <p>
                足迹、收藏等默认存储在您的浏览器本地。登录会话由服务端以加密 Cookie 维护，有效期约 30 天。我们不在自有数据库中长期保存您的社交账号资料；注销账号将清除服务端会话与本机数据。
              </p>
              <h3>您的权利</h3>
              <p>
                您可在「我的」中退出登录、注销账号、清除离线数据，或通过应用内反馈联系我们。注销后本机数据将被删除。
              </p>
              <h3>未成年人</h3>
              <p>若您未满 14 周岁，请在监护人同意下使用本应用。</p>
              <h3>联系我们</h3>
              <p>请通过应用内「意见反馈」联系运营方（需配置有效邮箱）。</p>
              <p style={{ marginTop: 24, fontSize: 10, color: 'var(--ink-s)' }}>最后更新：{buildDate}</p>
            </>
          ) : (
            <>
              <h3>Overview</h3>
              <p>
                MoZhou helps you explore historical and cultural places. We process personal information in line with applicable privacy laws.
              </p>
              <h3>What we collect</h3>
              <ul>
                <li><strong>Account (optional)</strong>: WeChat or QQ OAuth may provide nickname, avatar, and OpenID (server session only; secrets never ship to the app).</li>
                <li><strong>Guest mode</strong>: Use the app without linking a social account; data stays on device.</li>
                <li><strong>Location</strong>: For nearby places and maps; revocable in OS settings.</li>
                <li><strong>On-device data</strong>: Visits, saves, preferences, and some POI cache.</li>
                <li><strong>AI requests</strong>: Place names and related text sent to configured AI providers to generate guides.</li>
              </ul>
              <h3>Third-party services</h3>
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Purpose</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>AMap</td>
                    <td>Maps & POI</td>
                    <td>Location, queries</td>
                  </tr>
                  <tr>
                    <td>WeChat Open Platform</td>
                    <td>Sign-in</td>
                    <td>Nickname, avatar, OpenID</td>
                  </tr>
                  <tr>
                    <td>QQ Connect</td>
                    <td>Sign-in</td>
                    <td>Nickname, avatar, OpenID</td>
                  </tr>
                  <tr>
                    <td>DeepSeek / Gemini</td>
                    <td>AI guides</td>
                    <td>Place-related text</td>
                  </tr>
                  <tr>
                    <td>Unsplash (optional)</td>
                    <td>Photos</td>
                    <td>Search terms</td>
                  </tr>
                </tbody>
              </table>
              <h3>Retention</h3>
              <p>
                Most data stays on your device. Sign-in uses an HTTP-only cookie (~30 days). We do not keep long-term social profile databases; account deletion clears the session and local data.
              </p>
              <h3>Your rights</h3>
              <p>Sign out, delete account, or clear offline data from Me. Contact us via in-app Feedback.</p>
              <h3>Children</h3>
              <p>If you are under 14, use the app with guardian consent.</p>
              <h3>Contact</h3>
              <p>Use in-app Feedback when a support email is configured.</p>
              <p style={{ marginTop: 24, fontSize: 10, color: 'var(--ink-s)' }}>Last updated: {buildDate}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Privacy
