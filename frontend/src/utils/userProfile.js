import { useEffect, useState } from 'react'
import { clearAuthToken } from './api.js'

const CURRENT_USER_EMAIL_KEY = 'homestock:current-user-email'
const HOUSEHOLD_ADMIN_EMAIL_KEY = 'homestock:household-admin-email'
const PROFILE_CHANGED_EVENT = 'homestock:profile-changed'

function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function profileKey(email, field) {
  return `homestock:registered-user:${encodeURIComponent(normalizeEmail(email))}:${field}`
}

export function registerUserProfile(name, email) {
  const normalizedEmail = normalizeEmail(email)
  localStorage.setItem(profileKey(normalizedEmail, 'name'), name)
  localStorage.setItem(profileKey(normalizedEmail, 'email'), email.trim())
  localStorage.setItem(CURRENT_USER_EMAIL_KEY, normalizedEmail)
  if (!localStorage.getItem(HOUSEHOLD_ADMIN_EMAIL_KEY)) {
    localStorage.setItem(HOUSEHOLD_ADMIN_EMAIL_KEY, normalizedEmail)
  }
}

export function setCurrentUserEmail(email) {
  const normalizedEmail = normalizeEmail(email)
  localStorage.setItem(CURRENT_USER_EMAIL_KEY, normalizedEmail)
  if (!localStorage.getItem(HOUSEHOLD_ADMIN_EMAIL_KEY)) {
    localStorage.setItem(HOUSEHOLD_ADMIN_EMAIL_KEY, normalizedEmail)
  }
}

export function getHouseholdAdminEmail() {
  return localStorage.getItem(HOUSEHOLD_ADMIN_EMAIL_KEY)
}

export function getCurrentUserProfile() {
  const email = localStorage.getItem(CURRENT_USER_EMAIL_KEY)
  if (!email) return null

  const name = localStorage.getItem(profileKey(email, 'name'))
  const registeredEmail = localStorage.getItem(profileKey(email, 'email'))
  if (!name?.trim() || !registeredEmail) return null

  return {
    name,
    email: registeredEmail,
  }
}

export function getRegisteredUserProfile(email) {
  const normalizedEmail = normalizeEmail(email)
  const name = localStorage.getItem(profileKey(normalizedEmail, 'name'))
  const registeredEmail = localStorage.getItem(profileKey(normalizedEmail, 'email'))
  if (!name?.trim() || !registeredEmail) return null

  return { name, email: registeredEmail }
}

export function updateRegisteredUserProfileName(name) {
  const profile = getCurrentUserProfile()
  if (!profile) return null

  const updatedName = name.trim()
  if (!updatedName) return null

  localStorage.setItem(profileKey(profile.email, 'name'), updatedName)
  window.dispatchEvent(new Event(PROFILE_CHANGED_EVENT))
  return { ...profile, name: updatedName }
}

export function useCurrentUserProfile() {
  const [profile, setProfile] = useState(getCurrentUserProfile)

  useEffect(() => {
    function refreshProfile() {
      setProfile(getCurrentUserProfile())
    }

    window.addEventListener(PROFILE_CHANGED_EVENT, refreshProfile)
    window.addEventListener('storage', refreshProfile)
    return () => {
      window.removeEventListener(PROFILE_CHANGED_EVENT, refreshProfile)
      window.removeEventListener('storage', refreshProfile)
    }
  }, [])

  return profile
}

export function clearCurrentUserProfile() {
  localStorage.removeItem(CURRENT_USER_EMAIL_KEY)
  clearAuthToken()
  window.dispatchEvent(new Event(PROFILE_CHANGED_EVENT))
}
