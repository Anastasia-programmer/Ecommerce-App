import Constants from 'expo-constants'

/**
 * Address of the backend REST API (the server/ folder: same API as the website).
 * On a phone, "localhost" means the phone itself, so we use the computer's IP address.
 * Expo already knows it: it is the address the app was downloaded from ("192.168.1.5:8081").
 * EXPO_PUBLIC_API_URL in a .env file can override it.
 */
function getApiUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL
  const host = Constants.expoConfig?.hostUri?.split(':')[0]
  return `http://${host ?? 'localhost'}:3000/api`
}

export const API_URL = getApiUrl()

const TIMEOUT = 10000 // ms — a phone on a bad network should not wait forever

/**
 * Sends one HTTP request to the API with fetch.
 * - `body` is sent as JSON, `token` as "Authorization: Bearer <token>".
 * - Errors are thrown with the API message ({ "error": "..." }) and the HTTP status.
 */
async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    // No answer at all: server stopped, wrong address, or not on the same Wi-Fi
    throw new Error(
      `Cannot reach the server at ${API_URL}. Check that the API is running and that the phone is on the same Wi-Fi as the computer.`,
    )
  } finally {
    clearTimeout(timer)
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error ?? `Request failed with status ${response.status}`)
    error.status = response.status
    throw error
  }
  return data
}

// ---- Products (public) ---------------------------------------------------------
export const getProducts = () => request('/products')
export const getProduct = (id) => request(`/products/${id}`)

// ---- Authentication --------------------------------------------------------------
export const register = (user) => request('/auth/register', { method: 'POST', body: user })

// → { token, user }
export const login = (credentials) => request('/auth/login', { method: 'POST', body: credentials })

// Protected: needs the JWT → { user }
export const getMe = (token) => request('/auth/me', { token })
