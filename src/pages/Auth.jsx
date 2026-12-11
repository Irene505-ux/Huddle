import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { Sparkles, ArrowRight } from 'lucide-react'

export default function Auth({ mode = 'signup' }) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)

    if (isSignup) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
        },
      })

      if (signUpError) {
        setBusy(false)
        setError(signUpError.message)
        return
      }

      if (data?.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name: name.trim() || 'New learner',
        })
      }

      setBusy(false)
      if (data?.session) {
        navigate('/app')
      } else {
        setMessage('Account created! Check your inbox to confirm your email, then log in.')
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      setBusy(false)
      if (signInError) {
        setError(signInError.message)
        return
      }

      navigate('/app')
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.25rem',
      }}
    >
      <Link
        to="/"
        className="logo"
        style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}
      >
        huddle
      </Link>

      <div
        className="huddle-card"
        style={{
          width: '100%',
          maxWidth: '430px',
          padding: '2rem',
          cursor: 'default',
        }}
      >
        <div>
          <span className="hero-badge" style={{ marginBottom: '0.6rem' }}>
            <Sparkles size={13} /> {isSignup ? 'Join the community' : 'Welcome back'}
          </span>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>
            {isSignup ? 'Create your account' : 'Log in to huddle'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            {isSignup
              ? 'Start joining peer study sessions or hosting your own.'
              : 'Pick up right where your study groups left off.'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
                >
                  Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p style={{ color: '#f87171', fontSize: '0.86rem', marginTop: '0.15rem' }}>
                {error}
              </p>
            )}

            {message && (
              <p style={{ color: '#4ade80', fontSize: '0.86rem', marginTop: '0.15rem' }}>
                {message}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
              style={{ width: '100%', marginTop: '0.4rem' }}
            >
              {busy
                ? isSignup
                  ? 'Creating account...'
                  : 'Logging in...'
                : isSignup
                  ? 'Sign up'
                  : 'Log in'}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
        </div>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid var(--border-subtle)',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          {isSignup ? (
            <>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#ff8a70', fontWeight: 600, textDecoration: 'none' }}>
                Log in
              </Link>
            </>
          ) : (
            <>
              New to huddle?{' '}
              <Link to="/signup" style={{ color: '#ff8a70', fontWeight: 600, textDecoration: 'none' }}>
                Create an account
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}