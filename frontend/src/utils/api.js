
const API_BASE_URL = 'https://homestock-backend-kw5f.onrender.com/api'
export const AUTH_TOKEN_KEY = 'homestock:auth-token'

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token } = options
  const headers = { Accept: 'application/json' }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const authToken = token || getAuthToken()

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Could not connect to the server.', 0, null)
  }

  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}.`,
      response.status,
      data,
    )
  }

  return data
}

export function registerApi(name, email, password) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  })
}

export function loginApi(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function getProfileApi() {
  return apiRequest('/auth/profile')
}

export function changePasswordApi(currentPassword, newPassword) {
  return apiRequest('/auth/change-password', {
    method: 'PUT',
    body: { currentPassword, newPassword },
  })
}

export function createHouseholdApi() {
  return apiRequest('/households/create', {
    method: 'POST',
    body: {},
  })
}

export function joinHouseholdApi(inviteCode) {
  return apiRequest('/households/join', {
    method: 'POST',
    body: { inviteCode },
  })
}

export function getMyHouseholdApi() {
  return apiRequest('/households/my-household')
}

export function promoteHouseholdMemberApi(memberId) {
  return apiRequest(`/households/promote/${memberId}`, {
    method: 'PUT',
  })
}

export function demoteHouseholdMemberApi(memberId) {
  return apiRequest(`/households/demote/${memberId}`, {
    method: 'PUT',
  })
}

export function removeHouseholdMemberApi(memberId) {
  return apiRequest(`/households/remove/${memberId}`, {
    method: 'DELETE',
  })
}

export function renameHouseholdApi(name) {
  return apiRequest('/households/rename', {
    method: 'PUT',
    body: { name },
  })
}

export function getInventoryItemsApi() {
  return apiRequest('/inventory')
}

export function addInventoryItemApi(item) {
  return apiRequest('/inventory', {
    method: 'POST',
    body: item,
  })
}

export function updateInventoryItemApi(itemId, updates) {
  return apiRequest(`/inventory/${itemId}`, {
    method: 'PUT',
    body: updates,
  })
}

export function removeInventoryItemApi(itemId) {
  return apiRequest(`/inventory/${itemId}`, {
    method: 'DELETE',
  })
}

export function getHistoryApi() {
  return apiRequest('/history')
}
