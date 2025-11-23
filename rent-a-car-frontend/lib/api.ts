import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Crear instancia de axios con configuración base
export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para agregar token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth-token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar respuestas y errores de autenticación
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth-token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Tipos para la API
export interface User {
  id: number
  email: string
  nombre: string
  esAdmin: boolean
  empleadoId?: number
}

export interface AuthResponse {
  success: boolean
  data?: User
  message?: string
}

// Funciones de autenticación
export const authAPI = {
  // Verificar token actual
  verify: async (): Promise<User | null> => {
    try {
      const response = await api.get<AuthResponse>('/auth/verify')
      return response.data.success ? response.data.data || null : null
    } catch {
      return null
    }
  },

  // Obtener información del usuario actual
  me: async (): Promise<User | null> => {
    try {
      const response = await api.get<AuthResponse>('/auth/me')
      return response.data.success ? response.data.data || null : null
    } catch {
      return null
    }
  },

  // Cerrar sesión
  logout: async (): Promise<boolean> => {
    try {
      await api.post('/auth/logout')
      return true
    } catch {
      return false
    }
  },
}

export default api
