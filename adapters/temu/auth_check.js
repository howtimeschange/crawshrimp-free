;(async () => {
  const loginHints = ['login', 'signin', 'passport', 'sso']
  const href = String(location.href || '').toLowerCase()
  const bodyText = String(document.body?.innerText || '').toLowerCase()
  const looksLikeLogin = loginHints.some(token => href.includes(token)) || /登录|sign in|log in/.test(bodyText)
  return {
    success: true,
    data: [{ logged_in: !looksLikeLogin }],
    meta: { has_more: false, logged_in: !looksLikeLogin },
  }
})()
