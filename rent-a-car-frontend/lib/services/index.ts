import api from '../api'
import type {
  TipoVehiculo,
  Marca,
  Modelo,
  TipoCombustible,
  Vehiculo,
  Cliente,
  Empleado,
  Renta,
  Inspeccion
} from '../types'

// Tipos generales
export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  errors?: any[]
}

// Tipos de Vehículo
export const tiposVehiculoService = {
  getAll: async (): Promise<ApiResponse<TipoVehiculo[]>> => {
    const response = await api.get('/tipos-vehiculo')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<TipoVehiculo>> => {
    const response = await api.get(`/tipos-vehiculo/${id}`)
    return response.data
  },
  
  create: async (data: Omit<TipoVehiculo, 'id' | 'estado'>): Promise<ApiResponse<TipoVehiculo>> => {
    const response = await api.post('/tipos-vehiculo', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<TipoVehiculo>): Promise<ApiResponse<TipoVehiculo>> => {
    const response = await api.put(`/tipos-vehiculo/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/tipos-vehiculo/${id}`)
    return response.data
  }
}

// Marcas
export const marcasService = {
  getAll: async (): Promise<ApiResponse<Marca[]>> => {
    const response = await api.get('/marcas')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Marca>> => {
    const response = await api.get(`/marcas/${id}`)
    return response.data
  },
  
  create: async (data: Omit<Marca, 'id' | 'estado'>): Promise<ApiResponse<Marca>> => {
    const response = await api.post('/marcas', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Marca>): Promise<ApiResponse<Marca>> => {
    const response = await api.put(`/marcas/${id}`, data)
    return response.data
  },
  
  delete: async (id: number, force?: boolean): Promise<ApiResponse> => {
    const url = force ? `/marcas/${id}?force=true` : `/marcas/${id}`
    const response = await api.delete(url)
    return response.data
  }
}

// Modelos
export const modelosService = {
  getAll: async (): Promise<ApiResponse<Modelo[]>> => {
    const response = await api.get('/modelos')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Modelo>> => {
    const response = await api.get(`/modelos/${id}`)
    return response.data
  },
  
  create: async (data: Omit<Modelo, 'id' | 'estado' | 'marca'>): Promise<ApiResponse<Modelo>> => {
    const response = await api.post('/modelos', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Modelo>): Promise<ApiResponse<Modelo>> => {
    const response = await api.put(`/modelos/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/modelos/${id}`)
    return response.data
  }
}

// Tipos de Combustible
export const tiposCombustibleService = {
  getAll: async (): Promise<ApiResponse<TipoCombustible[]>> => {
    const response = await api.get('/tipos-combustible')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<TipoCombustible>> => {
    const response = await api.get(`/tipos-combustible/${id}`)
    return response.data
  },
  
  create: async (data: Omit<TipoCombustible, 'id' | 'estado'>): Promise<ApiResponse<TipoCombustible>> => {
    const response = await api.post('/tipos-combustible', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<TipoCombustible>): Promise<ApiResponse<TipoCombustible>> => {
    const response = await api.put(`/tipos-combustible/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/tipos-combustible/${id}`)
    return response.data
  }
}

// Vehículos
export const vehiculosService = {
  getAll: async (): Promise<ApiResponse<Vehiculo[]>> => {
    const response = await api.get('/vehiculos')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Vehiculo>> => {
    const response = await api.get(`/vehiculos/${id}`)
    return response.data
  },
  
  create: async (data: Omit<Vehiculo, 'id' | 'estado' | 'disponible' | 'tipoVehiculo' | 'marca' | 'modelo' | 'tipoCombustible'>): Promise<ApiResponse<Vehiculo>> => {
    const response = await api.post('/vehiculos', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Vehiculo>): Promise<ApiResponse<Vehiculo>> => {
    const response = await api.put(`/vehiculos/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/vehiculos/${id}`)
    return response.data
  }
}

// Helper function to normalize Cliente data from backend
const normalizeCliente = (cliente: any): Cliente => {
  return {
    ...cliente,
    limiteCrediticio: cliente.limiteCrediticio || Number(cliente.limiteCredito) || 0,
    tipoPersona: cliente.tipoPersona === "JURIDICA" ? "J" : 
                 cliente.tipoPersona === "FISICA" ? "F" : 
                 cliente.tipoPersona
  }
}

// Helper function to prepare Cliente data for backend
const prepareClienteForBackend = (cliente: any) => {
  return {
    ...cliente,
    limiteCrediticio: cliente.limiteCrediticio || cliente.limiteCredito || 0
  }
}

// Clientes
export const clientesService = {
  getAll: async (): Promise<ApiResponse<Cliente[]>> => {
    const response = await api.get('/clientes')
    if (response.data.success && response.data.data) {
      response.data.data = response.data.data.map(normalizeCliente)
    }
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Cliente>> => {
    const response = await api.get(`/clientes/${id}`)
    if (response.data.success && response.data.data) {
      response.data.data = normalizeCliente(response.data.data)
    }
    return response.data
  },
  
  create: async (data: Omit<Cliente, 'id'>): Promise<ApiResponse<Cliente>> => {
    const backendData = prepareClienteForBackend(data)
    const response = await api.post('/clientes', backendData)
    if (response.data.success && response.data.data) {
      response.data.data = normalizeCliente(response.data.data)
    }
    return response.data
  },
  
  update: async (id: number, data: Partial<Cliente>): Promise<ApiResponse<Cliente>> => {
    const backendData = prepareClienteForBackend(data)
    const response = await api.put(`/clientes/${id}`, backendData)
    if (response.data.success && response.data.data) {
      response.data.data = normalizeCliente(response.data.data)
    }
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/clientes/${id}`)
    return response.data
  }
}

// Empleados
export const empleadosService = {
  getAll: async (): Promise<ApiResponse<Empleado[]>> => {
    const response = await api.get('/empleados')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Empleado>> => {
    const response = await api.get(`/empleados/${id}`)
    return response.data
  },
  
  create: async (data: Omit<Empleado, 'id'>): Promise<ApiResponse<Empleado>> => {
    const response = await api.post('/empleados', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Empleado>): Promise<ApiResponse<Empleado>> => {
    const response = await api.put(`/empleados/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/empleados/${id}`)
    return response.data
  }
}

// Rentas
export const rentasService = {
  getAll: async (): Promise<ApiResponse<Renta[]>> => {
    const response = await api.get('/rentas')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Renta>> => {
    const response = await api.get(`/rentas/${id}`)
    return response.data
  },
  
  create: async (data: Omit<Renta, 'id' | 'estado' | 'montoTotal' | 'inspeccionId' | 'empleado' | 'cliente' | 'vehiculo' | 'fechaDevolucion'>): Promise<ApiResponse<Renta>> => {
    const response = await api.post('/rentas', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Renta>): Promise<ApiResponse<Renta>> => {
    const response = await api.put(`/rentas/${id}`, data)
    return response.data
  },
  
  devolver: async (id: number, data: { fechaDevolucionReal: string, comentarioDevolucion?: string }): Promise<ApiResponse<Renta>> => {
    const response = await api.put(`/rentas/${id}/devolver`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/rentas/${id}`)
    return response.data
  }
}

// Inspecciones
export const inspeccionesService = {
  getAll: async (): Promise<ApiResponse<Inspeccion[]>> => {
    const response = await api.get('/inspecciones')
    return response.data
  },
  
  getById: async (id: number): Promise<ApiResponse<Inspeccion>> => {
    const response = await api.get(`/inspecciones/${id}`)
    return response.data
  },
  
  getByRenta: async (rentaId: number): Promise<ApiResponse<Inspeccion[]>> => {
    const response = await api.get(`/inspecciones/renta/${rentaId}`)
    return response.data
  },
  
  create: async (data: Omit<Inspeccion, 'id' | 'createdAt' | 'updatedAt' | 'empleado' | 'cliente' | 'vehiculo' | 'rentas'>): Promise<ApiResponse<Inspeccion>> => {
    const response = await api.post('/inspecciones', data)
    return response.data
  },
  
  update: async (id: number, data: Partial<Inspeccion>): Promise<ApiResponse<Inspeccion>> => {
    const response = await api.put(`/inspecciones/${id}`, data)
    return response.data
  },
  
  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete(`/inspecciones/${id}`)
    return response.data
  }
}

// Reportes
export const reportesService = {
  getDashboard: async (): Promise<ApiResponse<any>> => {
    try {
      const response = await api.get('/reportes/dashboard')
      return response.data
    } catch (error: any) {
      throw error
    }
  },
  
  getDisponibilidadVehiculos: async (): Promise<ApiResponse<any[]>> => {
    const response = await api.get('/reportes/vehiculos/disponibilidad')
    return response.data
  },
  
  getRentasPorPeriodo: async (fechaInicio: string, fechaFin: string): Promise<ApiResponse<any>> => {
    const response = await api.get(`/reportes/rentas/periodo?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`)
    return response.data
  },
  
  getRankingClientes: async (): Promise<ApiResponse<any[]>> => {
    const response = await api.get('/reportes/clientes/ranking')
    return response.data
  },
  
  getComisionesEmpleados: async (fechaInicio: string, fechaFin: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/reportes/empleados/comisiones?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`)
    return response.data
  },
  
  getVehiculosMasRentados: async (): Promise<ApiResponse<any[]>> => {
    const response = await api.get('/reportes/vehiculos/mas-rentados')
    return response.data
  }
}
