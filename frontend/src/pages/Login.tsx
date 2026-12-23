import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Layers,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  Users,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import './Login.css'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      await login({
        email: email.trim(),
        password,
      })

      setPassword('')
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">

      <section className="login-brand-panel">

        <div className="login-brand">
          <Layers size={32} />
          <span>NovaCRM</span>
        </div>

        <div className="login-brand-content">

          <span className="login-tag">
            SMART BUSINESS MANAGEMENT
          </span>

          <h1>
            Build stronger relationships.
            Grow your business.
          </h1>

          <p>
            Manage your contacts, companies,
            sales pipeline and daily tasks
            in one powerful workspace.
          </p>

          <div className="login-feature">
            <Users size={22} />
            Customer relationship management
          </div>

          <div className="login-feature">
            <BarChart3 size={22} />
            Business analytics and insights
          </div>

          <div className="login-feature">
            <ShieldCheck size={22} />
            Secure workspace access
          </div>

        </div>

        <footer>
          NovaCRM — Your business, simplified.
        </footer>

      </section>

      <section className="login-form-panel">

        <div className="login-form-container">

          <div className="login-lock-icon">
            <LockKeyhole size={26} />
          </div>

          <h2>Welcome back</h2>

          <p className="login-subtitle">
            Sign in to your NovaCRM workspace.
          </p>

          <form onSubmit={handleSubmit}>

            <label htmlFor="login-email">
              Email address
            </label>

            <div className="login-input-wrapper">
              <Mail size={18} />

              <input
                id="login-email"
                type="email"
                placeholder="you@company.com"
                autoComplete="username"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={loading}
                maxLength={255}
                required
              />
            </div>

            <label htmlFor="login-password">
              Password
            </label>

            <div className="login-input-wrapper">

              <LockKeyhole size={18} />

              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                maxLength={72}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>

            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="login-security-note">
            <ShieldCheck size={16} />
            Protected by secure authentication
          </div>

        </div>

      </section>

    </main>
  )
}
