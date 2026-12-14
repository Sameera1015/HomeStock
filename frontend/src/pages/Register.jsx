import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext.js'
import { clearAuthToken, loginApi, registerApi, setAuthToken } from '../utils/api.js'
import { registerUserProfile } from '../utils/userProfile.js'

const emailPattern = /^\S+@\S+\.\S+$/

function Register() {
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [storageError, setStorageError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const { showToast } = useToast()

  function validate(formValues) {
    const nextErrors = {}
    if (!formValues.name.trim()) {
      nextErrors.name = 'Enter your name.'
    }

    if (!formValues.email.trim()) {
      nextErrors.email = 'Enter your email address.'
    } else if (!emailPattern.test(formValues.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!formValues.password) {
      nextErrors.password = 'Create a password.'
    } else if (formValues.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    if (!formValues.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.'
    } else if (formValues.confirmPassword !== formValues.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    return nextErrors
  }

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    setStorageError('')

    if (Object.keys(errors).length > 0) {
      setErrors(validate(nextValues))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    setStorageError('')

    try {
      const registrationResponse = await registerApi(
        values.name.trim(),
        values.email.trim(),
        values.password,
      )

      const loginResponse = await loginApi(values.email.trim(), values.password)
      if (!loginResponse?.token) {
        throw new Error('The server returned an invalid login response.')
      }

      const user = loginResponse.user || registrationResponse?.user
      if (!user?.name || !user?.email) {
        throw new Error('The server returned an invalid user profile.')
      }

      try {
        setAuthToken(loginResponse.token)
        registerUserProfile(user.name, user.email)
      } catch {
        clearAuthToken()
        setStorageError('Could not save your profile in this browser. Check storage settings and try again.')
        showToast('Could not save your profile in this browser.', 'error')
        return
      }

      showToast('Account created successfully.', 'success')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      const message = error?.message || 'Registration failed.'
      setStorageError(message)
      showToast(message, 'error')
    } finally {
      setIsSubmitting(false)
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
          <p className="auth-overline">GET STARTED</p>
          <h2>Create your HomeStock account</h2>
          <p className="auth-description">Set up your profile to organize your household.</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="register-name">Your name</label>
              <input
                autoComplete="name"
                id="register-name"
                name="name"
                type="text"
                value={values.name}
                onChange={handleChange}
                placeholder="Jordan Lee"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'register-name-error' : undefined}
              />
              {errors.name && <p className="field-error" id="register-name-error">{errors.name}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="register-email">Email address</label>
              <input
                autoComplete="email"
                id="register-email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-error' : undefined}
              />
              {errors.email && <p className="field-error" id="register-email-error">{errors.email}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <input
                autoComplete="new-password"
                id="register-password"
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'register-password-error' : undefined}
              />
              {errors.password && <p className="field-error" id="register-password-error">{errors.password}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="register-confirm-password">Confirm password</label>
              <input
                autoComplete="new-password"
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                value={values.confirmPassword}
                onChange={handleChange}
                placeholder="Enter your password again"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? 'register-confirm-password-error' : undefined
                }
              />
              {errors.confirmPassword && (
                <p className="field-error" id="register-confirm-password-error">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
            {storageError && <p className="field-error" role="alert">{storageError}</p>}
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register