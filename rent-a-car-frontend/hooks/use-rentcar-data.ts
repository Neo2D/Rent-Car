import { useRentcar } from "@/contexts/rentcar-context"
import { updateAllVehiculosDisponibilidad } from "@/lib/vehicle-utils"
import { useCallback } from "react"
// Simple ID generator for local storage
const generateId = () => Date.now().toString()
import {
  tiposVehiculoService,
  marcasService,
  modelosService,
  tiposCombustibleService,
  vehiculosService,
  clientesService,
  empleadosService,
  rentasService,
  inspeccionesService,
} from "@/lib/services"
import { useAuth } from "@/contexts/auth-context"
import type {
  TipoVehiculo,
  Marca,
  Modelo,
  TipoCombustible,
  Vehiculo,
  Cliente,
  Empleado,
  Inspeccion,
  Renta,
} from "@/lib/types"

export const useRentcarData = () => {
  const { data, dispatch, isLoading, refreshData } = useRentcar()
  const { isAuthenticated } = useAuth()

  const { tiposVehiculos, marcas, modelos, tiposCombustible, vehiculos, clientes, empleados, inspecciones, rentas } =
    data

  // Tipos de Vehículos
  const addTipoVehiculo = async (descripcion: string) => {
    if (isAuthenticated) {
      try {
        const response = await tiposVehiculoService.create({ descripcion })
        if (response.success && response.data) {
          dispatch({ type: "ADD_TIPO_VEHICULO", payload: response.data })
        }
      } catch (error) {
        console.error('Error adding tipo vehiculo:', error)
      }
    } else {
      const newTipo: TipoVehiculo = {
        id: parseInt(generateId()),
        descripcion,
        estado: true,
      }
      dispatch({ type: "ADD_TIPO_VEHICULO", payload: newTipo })
    }
  }

  const updateTipoVehiculo = async (tipo: TipoVehiculo) => {
    if (isAuthenticated) {
      try {
        const response = await tiposVehiculoService.update(tipo.id, tipo)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_TIPO_VEHICULO", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating tipo vehiculo:', error)
      }
    } else {
      dispatch({ type: "UPDATE_TIPO_VEHICULO", payload: tipo })
    }
  }

  const deleteTipoVehiculo = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await tiposVehiculoService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_TIPO_VEHICULO", payload: id.toString() })
        }
      } catch (error) {
        console.error('Error deleting tipo vehiculo:', error)
      }
    } else {
      dispatch({ type: "DELETE_TIPO_VEHICULO", payload: id.toString() })
    }
  }

  // Marcas
  const addMarca = async (descripcion: string) => {
    if (isAuthenticated) {
      try {
        const response = await marcasService.create({ descripcion })
        if (response.success && response.data) {
          dispatch({ type: "ADD_MARCA", payload: response.data })
        }
      } catch (error) {
        console.error('Error adding marca:', error)
      }
    } else {
      const newMarca: Marca = {
        id: parseInt(generateId()),
        descripcion,
        estado: true,
      }
      dispatch({ type: "ADD_MARCA", payload: newMarca })
    }
  }

  const updateMarca = async (marca: Marca) => {
    if (isAuthenticated) {
      try {
        const response = await marcasService.update(marca.id, marca)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_MARCA", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating marca:', error)
      }
    } else {
      dispatch({ type: "UPDATE_MARCA", payload: marca })
    }
  }

  const deleteMarca = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await marcasService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_MARCA", payload: id.toString() })
          // Refrescar datos para obtener cambios del backend
          await refreshData()
        } else {
          throw new Error(response.message || 'Error al eliminar marca')
        }
      } catch (error: any) {
        console.error('Error deleting marca:', error)
        const errorMessage = error?.response?.data?.message || error?.message || 'Error al eliminar marca'
        
        // Si el error menciona vehículos, preguntar al usuario si quiere forzar la eliminación
        if (errorMessage.includes('vehículos que la usan')) {
          const forceDelete = confirm(
            `${errorMessage}\n\n¿Deseas eliminar la marca de todas formas? Esto también eliminará todos los modelos asociados.`
          )
          
          if (forceDelete) {
            try {
              // Intentar eliminación forzada
              const forceResponse = await marcasService.delete(typeof id === 'string' ? parseInt(id) : id, true)
              if (forceResponse.success) {
                dispatch({ type: "DELETE_MARCA", payload: id.toString() })
                await refreshData()
                return
              }
            } catch (forceError: any) {
              throw new Error(forceError?.response?.data?.message || 'Error al eliminar marca forzadamente')
            }
          }
        }
        
        // Re-lanzar el error para que el componente lo maneje
        throw new Error(errorMessage)
      }
    } else {
      dispatch({ type: "DELETE_MARCA", payload: id.toString() })
      // Eliminar también modelos locales
      const modelosToDelete = data.modelos.filter(m => m.marcaId === (typeof id === 'string' ? parseInt(id) : id))
      modelosToDelete.forEach(modelo => {
        dispatch({ type: "DELETE_MODELO", payload: modelo.id.toString() })
      })
    }
  }

  // Modelos
  const addModelo = async (descripcion: string, marcaId: string) => {
    if (isAuthenticated) {
      try {
        const response = await modelosService.create({ descripcion, marcaId: parseInt(marcaId) })
        if (response.success && response.data) {
          dispatch({ type: "ADD_MODELO", payload: response.data })
          // No llamar refreshData inmediatamente - el auto-refresh se encargará
        }
      } catch (error) {
        console.error('Error adding modelo:', error)
      }
    } else {
      const newModelo: Modelo = {
        id: parseInt(generateId()),
        marcaId: parseInt(marcaId),
        descripcion,
        estado: true,
      }
      dispatch({ type: "ADD_MODELO", payload: newModelo })
    }
  }

  const updateModelo = async (modelo: Modelo) => {
    if (isAuthenticated) {
      try {
        const response = await modelosService.update(modelo.id, modelo)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_MODELO", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating modelo:', error)
      }
    } else {
      dispatch({ type: "UPDATE_MODELO", payload: modelo })
    }
  }

  const deleteModelo = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await modelosService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_MODELO", payload: id.toString() })
        } else {
          throw new Error(response.message || 'Error al eliminar modelo')
        }
      } catch (error: any) {
        console.error('Error deleting modelo:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al eliminar modelo')
      }
    } else {
      dispatch({ type: "DELETE_MODELO", payload: id.toString() })
    }
  }

  // Tipos de Combustible
  const addTipoCombustible = async (descripcion: string) => {
    if (isAuthenticated) {
      try {
        const response = await tiposCombustibleService.create({ descripcion })
        if (response.success && response.data) {
          dispatch({ type: "ADD_TIPO_COMBUSTIBLE", payload: response.data })
        }
      } catch (error) {
        console.error('Error adding tipo combustible:', error)
      }
    } else {
      const newTipo: TipoCombustible = {
        id: parseInt(generateId()),
        descripcion,
        estado: true,
      }
      dispatch({ type: "ADD_TIPO_COMBUSTIBLE", payload: newTipo })
    }
  }

  const updateTipoCombustible = async (tipo: TipoCombustible) => {
    if (isAuthenticated) {
      try {
        const response = await tiposCombustibleService.update(tipo.id, tipo)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_TIPO_COMBUSTIBLE", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating tipo combustible:', error)
      }
    } else {
      dispatch({ type: "UPDATE_TIPO_COMBUSTIBLE", payload: tipo })
    }
  }

  const deleteTipoCombustible = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await tiposCombustibleService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_TIPO_COMBUSTIBLE", payload: id.toString() })
        }
      } catch (error) {
        console.error('Error deleting tipo combustible:', error)
      }
    } else {
      dispatch({ type: "DELETE_TIPO_COMBUSTIBLE", payload: id.toString() })
    }
  }

  // Vehículos
  const addVehiculo = async (vehiculo: Omit<Vehiculo, "id">) => {
    if (isAuthenticated) {
      try {
        const vehiculoData = {
          descripcion: vehiculo.descripcion,
          noChasis: vehiculo.noChasis,
          noMotor: vehiculo.noMotor,
          noPlaca: vehiculo.noPlaca,
          tipoVehiculoId: vehiculo.tipoVehiculoId,
          marcaId: vehiculo.marcaId,
          modeloId: vehiculo.modeloId,
          tipoCombustibleId: vehiculo.tipoCombustibleId
        }
        const response = await vehiculosService.create(vehiculoData)
        if (response.success && response.data) {
          dispatch({ type: "ADD_VEHICULO", payload: response.data })
        }
      } catch (error) {
        console.error('Error adding vehiculo:', error)
      }
    } else {
      const newVehiculo: Vehiculo = {
        ...vehiculo,
        id: parseInt(generateId()),
      }
      dispatch({ type: "ADD_VEHICULO", payload: newVehiculo })
    }
  }

  const updateVehiculo = async (vehiculo: Vehiculo) => {
    if (isAuthenticated) {
      try {
        const response = await vehiculosService.update(vehiculo.id, vehiculo)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_VEHICULO", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating vehiculo:', error)
      }
    } else {
      dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
    }
  }

  const deleteVehiculo = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await vehiculosService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_VEHICULO", payload: id.toString() })
          await refreshData() // Refrescar datos después de eliminar
        } else {
          throw new Error(response.message || 'Error al eliminar vehículo')
        }
      } catch (error: any) {
        console.error('Error deleting vehiculo:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al eliminar vehículo')
      }
    } else {
      dispatch({ type: "DELETE_VEHICULO", payload: id.toString() })
    }
  }

  // Clientes
  const addCliente = async (cliente: Omit<Cliente, "id">) => {
    if (isAuthenticated) {
      try {
        const response = await clientesService.create(cliente)
        if (response.success && response.data) {
          dispatch({ type: "ADD_CLIENTE", payload: response.data })
          await refreshData() // Refrescar datos después de agregar
        } else {
          throw new Error(response.message || 'Error al agregar cliente')
        }
      } catch (error: any) {
        console.error('Error adding cliente:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al agregar cliente')
      }
    } else {
      const newCliente: Cliente = {
        ...cliente,
        id: parseInt(generateId()),
      }
      dispatch({ type: "ADD_CLIENTE", payload: newCliente })
    }
  }

  const updateCliente = async (cliente: Cliente) => {
    if (isAuthenticated) {
      try {
        const response = await clientesService.update(cliente.id, cliente)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_CLIENTE", payload: response.data })
          await refreshData() // Refrescar datos después de actualizar
        } else {
          throw new Error(response.message || 'Error al actualizar cliente')
        }
      } catch (error: any) {
        console.error('Error updating cliente:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al actualizar cliente')
      }
    } else {
      dispatch({ type: "UPDATE_CLIENTE", payload: cliente })
    }
  }

  const deleteCliente = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await clientesService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_CLIENTE", payload: id.toString() })
          await refreshData() // Refrescar datos después de eliminar
        } else {
          throw new Error(response.message || 'Error al eliminar cliente')
        }
      } catch (error: any) {
        console.error('Error deleting cliente:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al eliminar cliente')
      }
    } else {
      dispatch({ type: "DELETE_CLIENTE", payload: id.toString() })
    }
  }

  // Empleados
  const addEmpleado = async (empleado: Omit<Empleado, "id">) => {
    if (isAuthenticated) {
      try {
        const response = await empleadosService.create(empleado)
        if (response.success && response.data) {
          dispatch({ type: "ADD_EMPLEADO", payload: response.data })
          await refreshData() // Refrescar datos después de agregar
        }
      } catch (error) {
        console.error('Error adding empleado:', error)
      }
    } else {
      const newEmpleado: Empleado = {
        ...empleado,
        id: parseInt(generateId()),
      }
      dispatch({ type: "ADD_EMPLEADO", payload: newEmpleado })
    }
  }

  const updateEmpleado = async (empleado: Empleado) => {
    if (isAuthenticated) {
      try {
        const response = await empleadosService.update(empleado.id, empleado)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_EMPLEADO", payload: response.data })
        }
      } catch (error) {
        console.error('Error updating empleado:', error)
      }
    } else {
      dispatch({ type: "UPDATE_EMPLEADO", payload: empleado })
    }
  }

  const deleteEmpleado = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await empleadosService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_EMPLEADO", payload: id.toString() })
        }
      } catch (error) {
        console.error('Error deleting empleado:', error)
      }
    } else {
      dispatch({ type: "DELETE_EMPLEADO", payload: id.toString() })
    }
  }

  // Inspecciones
  const addInspeccion = async (inspeccion: Omit<Inspeccion, "id" | "createdAt" | "updatedAt">) => {
    if (isAuthenticated) {
      try {
        const inspeccionData = {
          tieneRalladuras: inspeccion.tieneRalladuras || false,
          cantidadCombustible: inspeccion.cantidadCombustible || 'MEDIO',
          tieneGomaRepuesto: inspeccion.tieneGomaRepuesto || true,
          tieneGato: inspeccion.tieneGato || true,
          tieneRoturasCristal: inspeccion.tieneRoturasCristal || false,
          estadoGomaDelanteraIzq: inspeccion.estadoGomaDelanteraIzq || 'BUENO',
          estadoGomaDelanteraDer: inspeccion.estadoGomaDelanteraDer || 'BUENO',
          estadoGomaTraseraIzq: inspeccion.estadoGomaTraseraIzq || 'BUENO',
          estadoGomaTraseraDer: inspeccion.estadoGomaTraseraDer || 'BUENO',
          observaciones: inspeccion.observaciones || '',
          estado: inspeccion.estado !== undefined ? inspeccion.estado : true,
          vehiculoId: inspeccion.vehiculoId,
          clienteId: inspeccion.clienteId,
          empleadoId: inspeccion.empleadoId
        }
        const response = await inspeccionesService.create(inspeccionData)
        if (response.success && response.data) {
          dispatch({ type: "ADD_INSPECCION", payload: response.data })
          await refreshData() // Refrescar datos después de agregar
        } else {
          throw new Error(response.message || 'Error al agregar inspección')
        }
      } catch (error: any) {
        console.error('Error adding inspeccion:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al agregar inspección')
      }
    } else {
      const newInspeccion: Inspeccion = {
        ...inspeccion,
        id: parseInt(generateId()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      dispatch({ type: "ADD_INSPECCION", payload: newInspeccion })
    }
  }

  const updateInspeccion = async (inspeccion: Inspeccion) => {
    if (isAuthenticated) {
      try {
        const response = await inspeccionesService.update(inspeccion.id, inspeccion)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_INSPECCION", payload: response.data })
          await refreshData() // Refrescar datos después de actualizar
        } else {
          throw new Error(response.message || 'Error al actualizar inspección')
        }
      } catch (error: any) {
        console.error('Error updating inspeccion:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al actualizar inspección')
      }
    } else {
      dispatch({ type: "UPDATE_INSPECCION", payload: inspeccion })
    }
  }

  const deleteInspeccion = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await inspeccionesService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_INSPECCION", payload: id.toString() })
          await refreshData() // Refrescar datos después de eliminar
        } else {
          throw new Error(response.message || 'Error al eliminar inspección')
        }
      } catch (error: any) {
        console.error('Error deleting inspeccion:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al eliminar inspección')
      }
    } else {
      dispatch({ type: "DELETE_INSPECCION", payload: id.toString() })
    }
  }

  // Rentas
  const addRenta = async (renta: Omit<Renta, "id" | "estado" | "montoTotal" | "inspeccionId" | "createdAt" | "updatedAt" | "cliente" | "vehiculo" | "empleado" | "fechaDevolucion">) => {
    if (isAuthenticated) {
      try {
        const rentaData = {
          noRenta: renta.noRenta,
          fechaRenta: renta.fechaRenta,
          fechaDevolucionPrevista: renta.fechaDevolucionPrevista,
          montoPorDia: renta.montoPorDia,
          cantidadDias: renta.cantidadDias,
          comentario: renta.comentario || '',
          clienteId: renta.clienteId,
          vehiculoId: renta.vehiculoId,
          empleadoId: renta.empleadoId
        }
        const response = await rentasService.create(rentaData)
        if (response.success && response.data) {
          dispatch({ type: "ADD_RENTA", payload: response.data })
          // Actualizar disponibilidad de vehículos después de agregar renta
          const updatedRentas = [...data.rentas, response.data]
          const updatedVehiculos = updateAllVehiculosDisponibilidad(data.vehiculos, updatedRentas)
          updatedVehiculos.forEach(vehiculo => {
            dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
          })
          await refreshData() // Refrescar datos después de agregar
        } else {
          throw new Error(response.message || 'Error al agregar renta')
        }
      } catch (error: any) {
        console.error('Error adding renta:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al agregar renta')
      }
    } else {
      const newRenta: Renta = {
        ...renta,
        id: parseInt(generateId()),
        estado: "ACTIVA",
        montoTotal: renta.montoPorDia * renta.cantidadDias,
        inspeccionId: 1 // Valor por defecto para modo local
      }
      dispatch({ type: "ADD_RENTA", payload: newRenta })
      // Actualizar disponibilidad de vehículos en modo local
      const updatedRentas = [...data.rentas, newRenta]
      const updatedVehiculos = updateAllVehiculosDisponibilidad(data.vehiculos, updatedRentas)
      updatedVehiculos.forEach(vehiculo => {
        dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
      })
    }
  }

  const updateRenta = async (renta: Renta) => {
    if (isAuthenticated) {
      try {
        const response = await rentasService.update(renta.id, renta)
        if (response.success && response.data) {
          dispatch({ type: "UPDATE_RENTA", payload: response.data })
          // Actualizar disponibilidad de vehículos después de actualizar renta
          const updatedRentas = data.rentas.map(r => r.id === renta.id ? response.data : r)
          const updatedVehiculos = updateAllVehiculosDisponibilidad(data.vehiculos, updatedRentas)
          updatedVehiculos.forEach(vehiculo => {
            dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
          })
          await refreshData() // Refrescar datos después de actualizar
        } else {
          throw new Error(response.message || 'Error al actualizar renta')
        }
      } catch (error: any) {
        console.error('Error updating renta:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al actualizar renta')
      }
    } else {
      dispatch({ type: "UPDATE_RENTA", payload: renta })
      // Actualizar disponibilidad de vehículos en modo local
      const updatedRentas = data.rentas.map(r => r.id === renta.id ? renta : r)
      const updatedVehiculos = updateAllVehiculosDisponibilidad(data.vehiculos, updatedRentas)
      updatedVehiculos.forEach(vehiculo => {
        dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
      })
    }
  }

  const deleteRenta = async (id: string | number) => {
    if (isAuthenticated) {
      try {
        const response = await rentasService.delete(typeof id === 'string' ? parseInt(id) : id)
        if (response.success) {
          dispatch({ type: "DELETE_RENTA", payload: id.toString() })
          await refreshData() // Refrescar datos después de eliminar
        } else {
          throw new Error(response.message || 'Error al eliminar renta')
        }
      } catch (error: any) {
        console.error('Error deleting renta:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Error al eliminar renta')
      }
    } else {
      dispatch({ type: "DELETE_RENTA", payload: id.toString() })
    }
  }

  // Función específica para cancelar rentas activas
  const cancelarRenta = async (renta: Renta) => {
    const rentaCancelada = {
      ...renta,
      estado: "CANCELADA" as const,
      fechaDevolucion: new Date().toISOString().split('T')[0]
    }
    
    try {
      await updateRenta(rentaCancelada)
    } catch (error: any) {
      console.error('Error cancelando renta:', error)
      throw new Error(error?.response?.data?.message || error?.message || 'Error al cancelar renta')
    }
  }

  // Función para sincronizar la disponibilidad de vehículos
  const syncVehiculoDisponibilidad = useCallback(() => {
    const updatedVehiculos = updateAllVehiculosDisponibilidad(data.vehiculos, data.rentas)
    updatedVehiculos.forEach(vehiculo => {
      dispatch({ type: "UPDATE_VEHICULO", payload: vehiculo })
    })
  }, [data.vehiculos, data.rentas, dispatch])

  // Función temporal para liberar todos los vehículos (reparación rápida)
  const liberarTodosLosVehiculos = () => {
    const hoy = new Date().toISOString().split('T')[0]
    data.rentas.forEach(renta => {
      if (renta.estado === "ACTIVA") {
        dispatch({
          type: "UPDATE_RENTA",
          payload: {
            ...renta,
            estado: "DEVUELTO",
            fechaDevolucion: hoy
          }
        })
      }
    })
    // Opcional: mostrar mensaje en consola
    console.log("🚗 Todos los vehículos han sido liberados (todas las rentas ahora están DEVUELTAS)")
  }

  return {
    tiposVehiculos,
    marcas,
    modelos,
    tiposCombustible,
    vehiculos,
    clientes,
    empleados,
    inspecciones,
    rentas,
    data,
    isLoading,
    refreshData,
    syncVehiculoDisponibilidad,
    // Tipos de Vehículos
    addTipoVehiculo,
    updateTipoVehiculo,
    deleteTipoVehiculo,
    // Marcas
    addMarca,
    updateMarca,
    deleteMarca,
    // Modelos
    addModelo,
    updateModelo,
    deleteModelo,
    // Tipos de Combustible
    addTipoCombustible,
    updateTipoCombustible,
    deleteTipoCombustible,
    // Vehículos
    addVehiculo,
    updateVehiculo,
    deleteVehiculo,
    // Clientes
    addCliente,
    updateCliente,
    deleteCliente,
    // Empleados
    addEmpleado,
    updateEmpleado,
    deleteEmpleado,
    // Inspecciones
    addInspeccion,
    updateInspeccion,
    deleteInspeccion,
    // Rentas
    addRenta,
    updateRenta,
    deleteRenta,
    cancelarRenta,
    liberarTodosLosVehiculos,
  }
}