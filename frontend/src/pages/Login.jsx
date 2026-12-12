import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getRegisteredUserProfile, setCurrentUserEmail } from '../utils/userProfile.js'

const emailPattern = /^\S+@\S+\.\S+$/

function Login() {
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [profileError, setProfileError] = useState('')
  const [storageError, setStorageError] = useState('')
  const navigate = useNavigate()

  function validate(formValues) {
    const nextErrors = {}
    if (!formValues.email.trim()) {
      nextErrors.email = 'Enter your email address.'
    } else if (!emailPattern.test(formValues.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!formValues.password) {
      nextErrors.password = 'Enter your password.'
    } else if (formValues.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    return nextErrors
  }

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    setProfileError('')
    setStorageError('')

    if (Object.keys(errors).length > 0) {
      setErrors(validate(nextValues))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      let registeredProfile
      try {
        setCurrentUserEmail(values.email)
        registeredProfile = getRegisteredUserProfile(values.email)
      } catch {
        setStorageError('Could not save your profile in this browser. Check storage settings and try again.')
        return
      }
      if (!registeredProfile) {
        setProfileError('No registered profile was found for this email. Please register first.')
        return
      }
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-brand-panel">
        <Link className="auth-brand" to="/login" aria-label="HomeStock sign in">
          <span className="auth-brand-mark" aria-hidden="true">H</span>
          <span>HomeStock</span>
        </Link>
        <div className="auth-brand-message">
          <span className="auth-brand-icon" aria-hidden="true">⌂</span>
          <h1>Everything at home, in one place.</h1>
          <p>Keep your household stock organized and in sync.</p>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <p className="auth-overline">WELCOME BACK</p>
          <h2>Sign in to HomeStock</h2>
          <p className="auth-description">Enter your details to continue.</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                autoComplete="email"
                id="login-email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
              />
              {errors.email && <p className="field-error" id="login-email-error">{errors.email}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                autoComplete="current-password"
                id="login-password"
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              {errors.password && <p className="field-error" id="login-password-error">{errors.password}</p>}
            </div>
            <button className="button button-primary auth-submit" type="submit">Sign in</button>
            {profileError && <p className="field-error" role="alert">{profileError}</p>}
            {storageError && <p className="field-error" role="alert">{storageError}</p>}
          </form>

          <p className="auth-switch">
            Don’t have an account? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login