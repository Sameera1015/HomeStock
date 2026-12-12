import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext.js'
import {
  clearCurrentUserProfile,
  updateRegisteredUserProfileName,
  useCurrentUserProfile,
} from '../utils/userProfile.js'

function ProfileSettings() {
  const profile = useCurrentUserProfile()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [name, setName] = useState(profile?.name || '')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const updatedProfile = updateRegisteredUserProfileName(name)

    if (!updatedProfile) {
      setError(name.trim() ? 'Could not update your profile name.' : 'Enter your profile name.')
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

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="page-overline">ACCOUNT</p>
          <h1>Profile &amp; Settings</h1>
          <p className="page-subtitle">Manage your HomeStock profile.</p>
        </div>
      </section>

      <section className="content-card profile-settings-card" aria-labelledby="profile-details-title">
        <div className="section-heading">
          <div>
            <h2 id="profile-details-title">Profile details</h2>
            <p>Your registered account information.</p>
          </div>
        </div>

        <form className="profile-details-form" onSubmit={handleSubmit} noValidate>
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
              aria-describedby={error ? 'profile-name-error' : undefined}
            />
            {error && <p className="field-error" id="profile-name-error">{error}</p>}
          </div>

          <div className="profile-readonly-field">
            <span>Email address</span>
            <strong>{profile?.email || 'Not available'}</strong>
          </div>

          <button className="button button-primary profile-save-button" type="submit">
            Save profile name
          </button>
        </form>
      </section>

      <section className="content-card profile-settings-card" aria-labelledby="password-title">
        <div className="section-heading">
          <div>
            <h2 id="password-title">Change Password</h2>
            <p>Password changes are not available in this frontend-only version.</p>
          </div>
          <span className="coming-soon-chip">Coming Soon</span>
        </div>
        <button className="button button-secondary" type="button" disabled>
          Change password
        </button>
      </section>

      <section className="content-card profile-settings-card" aria-labelledby="session-title">
        <div className="section-heading">
          <div>
            <h2 id="session-title">Session</h2>
            <p>Sign out of this browser profile.</p>
          </div>
        </div>
        <button className="button button-secondary" type="button" onClick={handleLogout}>
          Logout
        </button>
      </section>
    </div>
  )
}

export default ProfileSettings
