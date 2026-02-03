import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import './Login.css'

function Login({ isDemoMode, onDemoLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    // Demo mode - just store email locally
    if (isDemoMode) {
      onDemoLogin(email)
      setLoading(false)
      return
    }

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
          }
        })
        if (error) throw error
        
        // If user is returned and has a session, they're auto-confirmed
        if (data?.user && data?.session) {
          // Auto logged in, App.jsx will handle the redirect
          return
        }
        
        // If no session, email confirmation is required
        setMessage('Account created! You can now sign in.')
        setIsSignUp(false)
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <span className="login-emoji">🥞</span>
          <h1>Pancake Tracker</h1>
          <p>Track your child's allergen treatment</p>
          {isDemoMode && (
            <div className="demo-badge">
              ✨ Demo Mode - No account needed!
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          {!isDemoMode && (
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Loading...' : isDemoMode ? 'Start Demo' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        {!isDemoMode && (
          <div className="login-toggle">
            <button 
              type="button" 
              className="toggle-btn"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Login
