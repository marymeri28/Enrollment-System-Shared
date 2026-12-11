async function post(url: string, data: object) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return { ok: res.ok }
  } catch {
    return { ok: false } // no connection
  }
}

export function sendResetCode(email: string) {
  return post('/api/forgot-password', { email })
}

export function resetPassword(email: string, code: string, password: string) {
  return post('/api/reset-password', { email, code, password })
}