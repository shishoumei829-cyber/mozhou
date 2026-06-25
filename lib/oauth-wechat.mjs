import axios from 'axios'

export function buildWechatAuthorizeUrl({ appId, redirectUri, state }) {
  const params = new URLSearchParams({
    appid: appId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'snsapi_login',
    state,
  })
  return `https://open.weixin.qq.com/connect/qrconnect?${params.toString()}#wechat_redirect`
}

export async function exchangeWechatCode({ appId, appSecret, code }) {
  const { data } = await axios.get('https://api.weixin.qq.com/sns/oauth2/access_token', {
    params: {
      appid: appId,
      secret: appSecret,
      code,
      grant_type: 'authorization_code',
    },
    timeout: 15000,
  })
  if (data.errcode) {
    throw new Error(data.errmsg || `WECHAT_${data.errcode}`)
  }
  const { access_token, openid } = data
  const { data: profile } = await axios.get('https://api.weixin.qq.com/sns/userinfo', {
    params: { access_token, openid, lang: 'zh_CN' },
    timeout: 15000,
  })
  if (profile.errcode) {
    throw new Error(profile.errmsg || `WECHAT_PROFILE_${profile.errcode}`)
  }
  return {
    sub: `wechat:${openid}`,
    provider: 'wechat',
    displayName: profile.nickname || '微信用户',
    avatarUrl: profile.headimgurl || null,
  }
}
