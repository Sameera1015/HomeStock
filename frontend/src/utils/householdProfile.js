import { useEffect, useState } from 'react'

const HOUSEHOLD_NAME_KEY = 'homestock:household-name'
const HOUSEHOLD_NAME_EVENT = 'homestock:household-name-changed'
const DEFAULT_HOUSEHOLD_NAME = 'My Household'

export function getHouseholdName() {
  return localStorage.getItem(HOUSEHOLD_NAME_KEY) || DEFAULT_HOUSEHOLD_NAME
}

export function saveHouseholdName(name) {
  localStorage.setItem(HOUSEHOLD_NAME_KEY, name)
  window.dispatchEvent(new Event(HOUSEHOLD_NAME_EVENT))
}

export function useHouseholdName() {
  const [householdName, setHouseholdName] = useState(getHouseholdName)

  useEffect(() => {
    function refreshHouseholdName() {
      setHouseholdName(getHouseholdName())
    }

    window.addEventListener(HOUSEHOLD_NAME_EVENT, refreshHouseholdName)
    return () => window.removeEventListener(HOUSEHOLD_NAME_EVENT, refreshHouseholdName)
  }, [])

  return householdName
}
