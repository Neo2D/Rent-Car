"use client"

import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { authAPI, type User } from "@/lib/api"

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (userData: any) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isAuthenticated = !!user

  // Verificar autenticación al cargar la aplicación
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('auth-token')
      if (token) {
        try {
          const userData = await authAPI.verify()
          if (userData) {
            setUser(userData)
          } else {
            // Token inválido, limpiar
            localStorage.removeItem('auth-token')
            localStorage.removeItem('user')
          }
        } catch (error) {
          console.error('Error verifying auth:', error)
          localStorage.removeItem('auth-token')
          localStorage.removeItem('user')
        }
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (token: string) => {
    localStorage.setItem('auth-token', token)
    try {
      const userData = await authAPI.me()
      if (userData) {
        setUser(userData)
        localStorage.setItem('user', JSON.stringify(userData))
      }
    } catch (error) {
      console.error('Error getting user data:', error)
      localStorage.removeItem('auth-token')
      throw error
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Error during logout:', error)
    }

    // Limpiar datos locales independientemente del resultado de la API
    localStorage.removeItem('auth-token')
    localStorage.removeItem('user')
    setUser(null)
    window.location.href = '/login'
  }

  const updateUser = (userData: any) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}
