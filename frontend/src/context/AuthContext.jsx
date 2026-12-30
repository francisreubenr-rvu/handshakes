import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const AuthContext = createContext(null)

const TOKEN_KEY = 'handshakes_token'
const USER_KEY = 'handshakes_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const cached = localStorage.getItem(USER_KEY)
      if (cached) setUser(JSON.parse(cached))
    } catch {
      // ignore corrupt storage
    }
    setLoading(false)
  }, [])

  async function persist(u) {
    setUser(u)
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
    else localStorage.removeItem(USER_KEY)
  }

  async function signup(body) {
    const { userId, token, user } = await api.signup(body)
    localStorage.setItem(TOKEN_KEY, token)
    await persist(user)
    return user
  }

  async function login(body) {
    const { userId, token, user } = await api.login(body)
    localStorage.setItem(TOKEN_KEY, token)
    await persist(user)
    return user
  }

  async function refreshUser() {
    if (!user) return null
    const fresh = await api.getUser(user.userId)
    await persist(fresh)
    return fresh
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
    refreshUser,
    isAdmin: user?.role === 'admin',
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
