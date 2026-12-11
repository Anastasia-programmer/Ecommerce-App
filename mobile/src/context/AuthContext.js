import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from '../api'
import { clearAuth, loadAuth, saveAuth } from '../storage'

const AuthContext = createContext(null)
const SIGNED_OUT = { token: null, user: null }

/** A JWT holds its expiry date ("exp", in seconds) in its middle, base64-encoded part. */
function isTokenValid(token) {
  try {
    return JSON.parse(atob(token.split('.')[1])).exp * 1000 > Date.now()
  } catch {
    return false
  }
}

/**
 * Shares the logged-in user and the JWT with every screen (React Context).
 * login / register call the backend and re-throw its errors so the form can show them.
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(SIGNED_OUT)
  const [isRestoring, setIsRestoring] = useState(true)

  // On start, restore the saved login if its token has not expired
  useEffect(() => {
    loadAuth()
      .then((saved) => saved && isTokenValid(saved.token) && setAuth(saved))
      .catch(() => {})
      .finally(() => setIsRestoring(false))
  }, [])

  // useCallback keeps the same functions between renders (screens use them in effects)
  const login = useCallback(async (email, password) => {
    const { token, user } = await api.login({ email, password })
    setAuth({ token, user })
    await saveAuth({ token, user })
    return user
  }, [])

  // Create the account, then sign in directly with the same credentials
  const register = useCallback(
    async (name, email, password) => {
      await api.register({ name, email, password })
      return login(email, password)
    },
    [login],
  )

  const logout = useCallback(async () => {
    setAuth(SIGNED_OUT)
    await clearAuth()
  }, [])

  return (
    <AuthContext.Provider value={{ ...auth, isRestoring, login, register, logout }}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
