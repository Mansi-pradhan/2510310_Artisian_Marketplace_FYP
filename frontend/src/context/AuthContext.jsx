import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/auth.service.js'

const AuthContext = createContext(null)

function getStoredSession() {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const userText = localStorage.getItem('user') || sessionStorage.getItem('user')

    if (!token || !userText) return null
    return { token, user: JSON.parse(userText) }
  } catch {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    return null
  }
}

function saveSession(data, rememberMe = false) {
  if (!data?.token || !data?.user) {
    throw new Error('The server response did not include a user and authentication token.')
  }

  const persistentStorage = rememberMe ? localStorage : sessionStorage
  const temporaryStorage = rememberMe ? sessionStorage : localStorage

  temporaryStorage.removeItem('token')
  temporaryStorage.removeItem('user')
  persistentStorage.setItem('token', data.token)
  persistentStorage.setItem('user', JSON.stringify(data.user))
  return data.user
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [storedSession] = useState(getStoredSession)
  const [isLoading, setIsLoading] = useState(Boolean(storedSession))
  const isAuthenticated = Boolean(user)

  useEffect(() => {
    let isMounted = true
    if (!storedSession) return undefined

    authService.getCurrentUser(storedSession.token)
      .then(({ user: currentUser }) => {
        if (isMounted) setUser(currentUser)
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('user')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [storedSession])

  async function login(credentials) {
    const session = await authService.login(credentials)
    const authenticatedUser = saveSession(session, credentials.rememberMe)
    setUser(authenticatedUser)
    return authenticatedUser
  }

  async function register(details) {
    return authService.register(details)
  }

  async function verifyRegistration(details) {
    const session = await authService.verifyRegistration(details)
    const authenticatedUser = saveSession(session)
    setUser(authenticatedUser)
    return authenticatedUser
  }

  async function resendRegistrationCode(email) {
    return authService.resendRegistrationCode(email)
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    setUser(null)
  }

  const contextValue = { user, isAuthenticated, isLoading, login, register, verifyRegistration, resendRegistrationCode, logout }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

// The context hook belongs with its provider so the authentication interface stays easy to find.
function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}

// eslint-disable-next-line react-refresh/only-export-components
export { AuthProvider, useAuth }
