import { useEffect, useState } from 'react'

type User = { id: number; username: string }

async function authRequest(path: string, body?: object): Promise<Response> {
  return fetch(`/api/auth/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

export default function AuthPanel() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checkAttempt, setCheckAttempt] = useState(0)
  const [checkFailed, setCheckFailed] = useState(false)

  useEffect(() => {
    let active = true
    async function check() {
      try {
        const response = await authRequest('me')
        if (!response.ok && response.status !== 401) throw new Error()
        const account = response.ok ? await response.json() as User : null
        if (active) { setUser(account); setCheckFailed(false) }
      } catch {
        if (active) setCheckFailed(true)
      } finally {
        if (active) setChecking(false)
      }
    }
    void check()
    return () => { active = false }
  }, [checkAttempt])

  async function submit(logout = false) {
    setBusy(true)
    setError('')
    try {
      const response = await authRequest(logout ? 'logout' : mode, logout ? {} : { username, password })
      const result = await response.json() as User & { error?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to complete request.')
      setUser(logout ? null : result)
      setPassword('')
      setUsername('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to connect. Please retry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-panel" aria-label="Your account">
      {checking ? <p role="status">Checking your session…</p> : checkFailed ? (
        <div role="alert">
          <p>Cannot check your account. Make sure the Go server is running.</p>
          <button type="button" onClick={() => { setChecking(true); setCheckAttempt(value => value + 1) }}>Retry</button>
        </div>
      ) : user ? (
        <div>
          <p role="status">Signed in as <strong>{user.username}</strong></p>
          <button type="button" disabled={busy} onClick={() => void submit(true)}>Log out</button>
        </div>
      ) : (
        <form className="comment-form" onSubmit={event => { event.preventDefault(); void submit() }}>
          <h2>{mode === 'login' ? 'Log in' : 'Create an account'}</h2>
          <p>You can browse discussions without an account.</p>
          <label htmlFor="auth-username">Username</label>
          <input id="auth-username" autoComplete="username" value={username} required
            disabled={busy} onChange={event => setUsername(event.target.value)} />
          <label htmlFor="auth-password">Password</label>
          <input id="auth-password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password} required disabled={busy} onChange={event => setPassword(event.target.value)} />
          {mode === 'register' && <p>Username: 3–32 letters, numbers or underscores. Password: 8–72 bytes (up to 72 ASCII characters).</p>}
          <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}</button>
          <button type="button" disabled={busy} onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login'); setError(''); setPassword('')
          }}>{mode === 'login' ? 'Need an account? Register' : 'Already registered? Log in'}</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
