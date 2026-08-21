import { useEffect, useState, type FormEvent } from 'react'
import {
  getProfile,
  healthCheck,
  login,
  signup,
  type AuthUser,
} from './api'
import './App.css'

type Mode = 'login' | 'signup'

const TOKEN_KEY = 'jwt_auth_token'

function App() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_KEY),
  )
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [profileMessage, setProfileMessage] = useState<string | null>(null)
  const [backendStatus, setBackendStatus] = useState('checking…')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    healthCheck()
      .then((data) => setBackendStatus(data.status ?? 'ok'))
      .catch(() => setBackendStatus('unreachable'))
  }, [])

  useEffect(() => {
    if (!token) {
      setProfileMessage(null)
      return
    }

    getProfile(token)
      .then((data) => setProfileMessage(data.message ?? null))
      .catch((err: Error) => {
        setError(err.message)
        setToken(null)
        localStorage.removeItem(TOKEN_KEY)
      })
  }, [token])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result =
        mode === 'login'
          ? await login(email, password)
          : await signup(email, password)

      if (typeof result === 'string') {
        setError(result)
        return
      }

      if (mode === 'signup') {
        setMode('login')
        setError(null)
        setUserEmail(result.email)
        return
      }

      const auth = result as AuthUser
      if (!auth.token) {
        setError('Login succeeded but no token was returned')
        return
      }

      localStorage.setItem(TOKEN_KEY, auth.token)
      setToken(auth.token)
      setUserEmail(auth.email)
      setPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUserEmail(null)
    setProfileMessage(null)
  }

  return (
    <main className="app">
      <header className="header">
        <h1>JWT Auth</h1>
        <p className="status">
          Backend: <span data-ok={backendStatus === 'ok'}>{backendStatus}</span>
        </p>
      </header>

      {token ? (
        <section className="panel">
          <h2>Profile</h2>
          <p>{profileMessage ?? `Signed in as ${userEmail ?? 'user'}`}</p>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </section>
      ) : (
        <section className="panel">
          <div className="tabs">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login')
                setError(null)
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup')
                setError(null)
              }}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
              />
            </label>
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={loading}>
              {loading
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Log in'
                  : 'Create account'}
            </button>
          </form>
        </section>
      )}
    </main>
  )
}

export default App
