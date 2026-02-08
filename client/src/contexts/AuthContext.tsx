import React, { createContext, useState, useEffect, ReactNode } from 'react'
import axios from 'axios'

export interface User {
  id: number
  email: string
  name?: string
  role: 'USER' | 'ADMIN'
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name?: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refresh: async () => {},
})

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch profile on mount to persist login
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/api/auth/profile', { withCredentials: true })
        setUser(res.data)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const login = async (email: string, password: string) => {
    const res = await axios.post('/api/auth/login', { email, password }, { withCredentials: true })
    setUser(res.data.user)
  }

  const registerUser = async (email: string, password: string, name?: string) => {
    await axios.post('/api/auth/register', { email, password, name })
    // Automatically log in after registration
    await login(email, password)
  }

  const logout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true })
    setUser(null)
  }

  const refresh = async () => {
    try {
      const res = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
      // token refreshed via cookies; optionally update user
      return res.data
    } catch (err) {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register: registerUser, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}