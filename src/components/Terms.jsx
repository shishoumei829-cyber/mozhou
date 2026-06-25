import React from 'react'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

const Terms = ({ language, onClose }) => {
  const rootRef = useInkOverlayMotion(true, [language])

  return (
    <div className="legal-overlay" ref={rootRef} onClick={onClose}>
      <div className="legal-content" data-ink-panel onClick={e => e.stopPropagation()}>
        <div className="legal-header" data-ink-item>
          <h2>{language === 'en' ? 'Terms of Service' : '用户协议'}</h2>
          <button className="legal-close" onClick={onClose}>×</button>
        </div>
        <div className="legal-body">
          {language === 'zh' ? (
            <>
              <h3>服务条款</h3>
              <p>使用墨舟即表示您同意本协议的所有条款。</p>
              
              <h3>服务描述</h3>
              <p>墨舟是一款帮助用户探索和记录地点的移动应用。我们保留随时修改或终止服务的权利。</p>
              
              <h3>用户责任</h3>
              <p>您应确保使用本应用时遵守当地法律法规，不得利用本应用从事违法活动。</p>

              <h3>账号与登录</h3>
              <p>您可选择微信、QQ 或游客方式使用。墨舟当前<strong>完全免费</strong>，无会员、订阅或应用内购买。第三方登录受相应平台协议约束；您可随时退出登录或注销账号并清除本机数据。</p>
              
              <h3>AI 内容</h3>
              <p>景点 AI 解读由第三方模型生成，仅供参考，不构成专业导游、考古或法律意见。请勿将生成内容用于商业转载而未获授权。</p>

              <h3>免责声明</h3>
              <p>应用中的地点信息仅供参考，我们不保证其准确性。使用地图、AI 等服务产生的责任由相关服务提供方承担。</p>
              
              <h3>知识产权</h3>
              <p>本应用的所有权和解释权归墨舟所有。未经授权，不得复制或修改应用内容。</p>
              
              <h3>终止服务</h3>
              <p>我们有权在任何时候终止或暂停您的访问权限，无需事先通知。</p>
              
              <p style={{ marginTop: 24, fontSize: 10, color: 'var(--ink-s)' }}>
                最后更新：{typeof __APP_BUILD_DATE__ !== 'undefined' ? __APP_BUILD_DATE__ : ''}
              </p>
            </>
          ) : (
            <>
              <h3>Terms of Service</h3>
              <p>By using MoZhou, you agree to all terms and conditions in this agreement.</p>
              
              <h3>Service Description</h3>
              <p>MoZhou is a mobile app that helps users explore and record places. We reserve the right to modify or terminate services at any time.</p>
              
              <h3>User Responsibilities</h3>
              <p>You must ensure compliance with local laws and regulations when using this app. Do not use this app for any illegal activities.</p>

              <h3>Accounts</h3>
              <p>You may sign in with WeChat, QQ, or as a guest. MoZhou is <strong>free</strong> with no subscriptions or in-app purchases. You may sign out or delete your account and clear on-device data at any time.</p>
              
              <h3>AI Content</h3>
              <p>AI-generated place descriptions are for reference only and are not professional tour, academic, or legal advice.</p>

              <h3>Disclaimer</h3>
              <p>Place information is for reference only. Liability for map and AI services rests with the respective providers.</p>
              
              <h3>Intellectual Property</h3>
              <p>MoZhou owns all rights to this app. Unauthorized copying or modification of app content is prohibited.</p>
              
              <h3>Service Termination</h3>
              <p>We reserve the right to terminate or suspend your access at any time without prior notice.</p>
              
              <p style={{ marginTop: 24, fontSize: 10, color: 'var(--ink-s)' }}>
                Last updated: {typeof __APP_BUILD_DATE__ !== 'undefined' ? __APP_BUILD_DATE__ : ''}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Terms