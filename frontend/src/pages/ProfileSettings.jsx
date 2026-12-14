
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext.js'
import {
  clearCurrentUserProfile,
  updateRegisteredUserProfileName,
  useCurrentUserProfile,
} from '../utils/userProfile.js'
import { changePasswordApi } from '../utils/api.js'

function ProfileSettings() {
  const profile = useCurrentUserProfile()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [name, setName] = useState(profile?.name || '')
  const [error, setError] = useState('')

  const [passwordValues, setPasswordValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [passwordErrors, setPasswordErrors] = useState({})
  const [showPasswords, setShowPasswords] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const updatedProfile = updateRegisteredUserProfileName(name)

    if (!updatedProfile) {
      setError(
        name.trim()
          ? 'Could not update your profile name.'
          : 'Enter your profile name.'
      )
      showToast('Could not update your profile name.', 'error')
      return
    }

    setName(updatedProfile.name)
    setError('')
    showToast('Profile name updated.', 'success')
  }

  function handleLogout() {
    clearCurrentUserProfile()
    navigate('/login', { replace: true })
  }

  function validatePasswordValues(values) {
    const nextErrors = {}

    if (!values.currentPassword) {
      nextErrors.currentPassword = 'Enter your current password.'
    }

    if (!values.newPassword) {
      nextErrors.newPassword = 'Enter a new password.'
    } else if (values.newPassword.length < 8) {
      nextErrors.newPassword =
        'New password must be at least 8 characters.'
    } else if (
      values.currentPassword &&
      values.newPassword === values.currentPassword
    ) {
      nextErrors.newPassword =
        'New password must be different from your current password.'
    }

    if (!values.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your new password.'
    } else if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    return nextErrors
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target

    const nextValues = {
      ...passwordValues,
      [name]: value,
    }

    setPasswordValues(nextValues)

    if (Object.keys(passwordErrors).length > 0) {
      setPasswordErrors(validatePasswordValues(nextValues))
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()

    const nextErrors = validatePasswordValues(passwordValues)
    setPasswordErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      showToast('Please correct the password fields.', 'error')
      return
    }

    try {
      setIsChangingPassword(true)

      await changePasswordApi(
        passwordValues.currentPassword,
        passwordValues.newPassword
      )

      setPasswordValues({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setPasswordErrors({})
      setShowPasswords(false)

      showToast('Password changed successfully.', 'success')
    } catch (error) {
      showToast(
        error.message || 'Could not change password.',
        'error'
      )
    } finally {
      setIsChangingPassword(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="page-overline">ACCOUNT</p>
          <h1>Profile &amp; Settings</h1>
          <p className="page-subtitle">
            Manage your HomeStock profile.
          </p>
        </div>
      </section>

      <section
        className="content-card profile-settings-card"
        aria-labelledby="profile-details-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="profile-details-title">Profile details</h2>
            <p>Your registered account information.</p>
          </div>
        </div>

        <form
          className="profile-details-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-field">
            <label htmlFor="profile-name">Profile name</label>

            <input
              id="profile-name"
              name="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
              placeholder="Your name"
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? 'profile-name-error' : undefined
              }
            />

            {error && (
              <p className="field-error" id="profile-name-error">
                {error}
              </p>
            )}
          </div>

          <div className="profile-readonly-field">
            <span>Email address</span>
            <strong>{profile?.email || 'Not available'}</strong>
          </div>

          <button
            className="button button-primary profile-save-button"
            type="submit"
          >
            Save profile name
          </button>
        </form>
      </section>

      <section
        className="content-card profile-settings-card"
        aria-labelledby="password-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="password-title">Change Password</h2>
            <p>Update the password for your account.</p>
          </div>
        </div>

        <form
          className="profile-details-form"
          onSubmit={handlePasswordSubmit}
          noValidate
        >
          <button
            className="button button-secondary"
            type="button"
            onClick={() =>
              setShowPasswords((current) => !current)
            }
          >
            {showPasswords ? 'Hide passwords' : 'Show passwords'}
          </button>

          <div className="form-field">
            <label htmlFor="current-password">
              Current Password
            </label>

            <input
              autoComplete="current-password"
              id="current-password"
              name="currentPassword"
              type={showPasswords ? 'text' : 'password'}
              value={passwordValues.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter your current password"
              aria-invalid={Boolean(passwordErrors.currentPassword)}
            />

            {passwordErrors.currentPassword && (
              <p className="field-error">
                {passwordErrors.currentPassword}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="new-password">New Password</label>

            <input
              autoComplete="new-password"
              id="new-password"
              name="newPassword"
              type={showPasswords ? 'text' : 'password'}
              value={passwordValues.newPassword}
              onChange={handlePasswordChange}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(passwordErrors.newPassword)}
            />

            {passwordErrors.newPassword && (
              <p className="field-error">
                {passwordErrors.newPassword}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="confirm-new-password">
              Confirm New Password
            </label>

            <input
              autoComplete="new-password"
              id="confirm-new-password"
              name="confirmPassword"
              type={showPasswords ? 'text' : 'password'}
              value={passwordValues.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Enter your new password again"
              aria-invalid={Boolean(passwordErrors.confirmPassword)}
            />

            {passwordErrors.confirmPassword && (
              <p className="field-error">
                {passwordErrors.confirmPassword}
              </p>
            )}
          </div>

          <button
            className="button button-primary profile-save-button"
            type="submit"
            disabled={isChangingPassword}
          >
            {isChangingPassword
              ? 'Changing Password...'
              : 'Change Password'}
          </button>
        </form>
      </section>

      <section
        className="content-card profile-settings-card"
        aria-labelledby="session-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="session-title">Session</h2>
            <p>Sign out of this browser profile.</p>
          </div>
        </div>

        <button
          className="button button-secondary"
          type="button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </section>
    </div>
  )
}

export default ProfileSettings
