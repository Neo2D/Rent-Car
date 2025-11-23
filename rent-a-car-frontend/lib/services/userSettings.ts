import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Configurar axios con token de autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('auth-token')
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}

export const userSettingsService = {
  // Obtener perfil del usuario
  async getProfile() {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/user-settings/profile`, {
        headers: getAuthHeaders()
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener el perfil del usuario')
    }
  },

  // Actualizar email del usuario
  async updateEmail(newEmail: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user-settings/email`, {
        newEmail
      }, {
        headers: getAuthHeaders()
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al actualizar el correo electrónico')
    }
  },

  // Actualizar contraseña del usuario
  async updatePassword(currentPassword: string, newPassword: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user-settings/password`, {
        currentPassword,
        newPassword
      }, {
        headers: getAuthHeaders()
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al actualizar la contraseña')
    }
  },

  // Actualizar nombre del usuario
  async updateNombre(newNombre: string) {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user-settings/nombre`, {
        newNombre
      }, {
        headers: getAuthHeaders()
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al actualizar el nombre')
    }
  }
}
