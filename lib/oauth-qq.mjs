import axios from 'axios'

export function buildQqAuthorizeUrl({ appId, redirectUri, state }) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: appId,
    redirect_uri: redirectUri,
    state,
    scope: 'get_user_info',
  })
  return `https://graph.qq.com/oauth2.0/authorize?${params.toString()}`
}

export async function exchangeQqCode({ appId, appKey, redirectUri, code }) {
  const { data: tokenRaw } = await axios.get('https://graph.qq.com/oauth2.0/token', {
    params: {
      grant_type: 'authorization_code',
      client_id: appId,
      client_secret: appKey,
      code,
      redirect_uri: redirectUri,
      fmt: 'json',
    },
    timeout: 15000,
  })
  if (tokenRaw.error) {
    throw new Error(tokenRaw.error_description || tokenRaw.error)
  }
  const accessToken = tokenRaw.access_token

  const { data: meRaw } = await axios.get('https://graph.qq.com/oauth2.0/me', {
    params: { access_token: accessToken, fmt: 'json' },
    timeout: 15000,
  })
  if (meRaw.error) {
    throw new Error(meRaw.error_description || meRaw.error)
  }
  const openid = meRaw.openid

  const { data: profile } = await axios.get('https://graph.qq.com/user/get_user_info', {
    params: {
      access_token: accessToken,
      oauth_consumer_key: appId,
      openid,
    },
    timeout: 15000,
  })
  if (profile.ret !== 0) {
    throw new Error(profile.msg || 'QQ_PROFILE_ERROR')
  }

  return {
    sub: `qq:${openid}`,
    provider: 'qq',
    displayName: profile.nickname || 'QQ用户',
    avatarUrl: profile.figureurl_qq_2 || profile.figureurl_qq_1 || null,
  }
}
