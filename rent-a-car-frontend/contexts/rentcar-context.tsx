"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect, useState, type ReactNode } from "react"
import type {
  RentcarData,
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
// import { loadData } from "@/lib/storage"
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
import { useAuth } from "./auth-context"

type RentcarAction =
  | { type: "LOAD_DATA"; payload: RentcarData }
  | { type: "ADD_TIPO_VEHICULO"; payload: TipoVehiculo }
  | { type: "UPDATE_TIPO_VEHICULO"; payload: TipoVehiculo }
  | { type: "DELETE_TIPO_VEHICULO"; payload: string }
  | { type: "ADD_MARCA"; payload: Marca }
  | { type: "UPDATE_MARCA"; payload: Marca }
  | { type: "DELETE_MARCA"; payload: string }
  | { type: "ADD_MODELO"; payload: Modelo }
  | { type: "UPDATE_MODELO"; payload: Modelo }
  | { type: "DELETE_MODELO"; payload: string }
  | { type: "ADD_TIPO_COMBUSTIBLE"; payload: TipoCombustible }
  | { type: "UPDATE_TIPO_COMBUSTIBLE"; payload: TipoCombustible }
  | { type: "DELETE_TIPO_COMBUSTIBLE"; payload: string }
  | { type: "ADD_VEHICULO"; payload: Vehiculo }
  | { type: "UPDATE_VEHICULO"; payload: Vehiculo }
  | { type: "DELETE_VEHICULO"; payload: string }
  | { type: "ADD_CLIENTE"; payload: Cliente }
  | { type: "UPDATE_CLIENTE"; payload: Cliente }
  | { type: "DELETE_CLIENTE"; payload: string }
  | { type: "ADD_EMPLEADO"; payload: Empleado }
  | { type: "UPDATE_EMPLEADO"; payload: Empleado }
  | { type: "DELETE_EMPLEADO"; payload: string }
  | { type: "ADD_INSPECCION"; payload: Inspeccion }
  | { type: "UPDATE_INSPECCION"; payload: Inspeccion }
  | { type: "DELETE_INSPECCION"; payload: string }
  | { type: "ADD_RENTA"; payload: Renta }
  | { type: "UPDATE_RENTA"; payload: Renta }
  | { type: "DELETE_RENTA"; payload: string }

const rentcarReducer = (state: RentcarData, action: RentcarAction): RentcarData => {
  switch (action.type) {
    case "LOAD_DATA":
      return action.payload

    case "ADD_TIPO_VEHICULO":
      return { ...state, tiposVehiculos: [...state.tiposVehiculos, action.payload] }
    case "UPDATE_TIPO_VEHICULO":
      return {
        ...state,
        tiposVehiculos: state.tiposVehiculos.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_TIPO_VEHICULO":
      return {
        ...state,
        tiposVehiculos: state.tiposVehiculos.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_MARCA":
      return { ...state, marcas: [...state.marcas, action.payload] }
    case "UPDATE_MARCA":
      return {
        ...state,
        marcas: state.marcas.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_MARCA":
      return {
        ...state,
        marcas: state.marcas.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_MODELO":
      return { ...state, modelos: [...state.modelos, action.payload] }
    case "UPDATE_MODELO":
      return {
        ...state,
        modelos: state.modelos.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_MODELO":
      return {
        ...state,
        modelos: state.modelos.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_TIPO_COMBUSTIBLE":
      return { ...state, tiposCombustible: [...state.tiposCombustible, action.payload] }
    case "UPDATE_TIPO_COMBUSTIBLE":
      return {
        ...state,
        tiposCombustible: state.tiposCombustible.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_TIPO_COMBUSTIBLE":
      return {
        ...state,
        tiposCombustible: state.tiposCombustible.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_VEHICULO":
      return { ...state, vehiculos: [...state.vehiculos, action.payload] }
    case "UPDATE_VEHICULO":
      return {
        ...state,
        vehiculos: state.vehiculos.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_VEHICULO":
      return {
        ...state,
        vehiculos: state.vehiculos.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_CLIENTE":
      return { ...state, clientes: [...state.clientes, action.payload] }
    case "UPDATE_CLIENTE":
      return {
        ...state,
        clientes: state.clientes.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_CLIENTE":
      return {
        ...state,
        clientes: state.clientes.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_EMPLEADO":
      return { ...state, empleados: [...state.empleados, action.payload] }
    case "UPDATE_EMPLEADO":
      return {
        ...state,
        empleados: state.empleados.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_EMPLEADO":
      return {
        ...state,
        empleados: state.empleados.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_INSPECCION":
      return { ...state, inspecciones: [...state.inspecciones, action.payload] }
    case "UPDATE_INSPECCION":
      return {
        ...state,
        inspecciones: state.inspecciones.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_INSPECCION":
      return {
        ...state,
        inspecciones: state.inspecciones.filter((item) => item.id !== parseInt(action.payload)),
      }

    case "ADD_RENTA":
      return { ...state, rentas: [...state.rentas, action.payload] }
    case "UPDATE_RENTA":
      return {
        ...state,
        rentas: state.rentas.map((item) => (item.id === action.payload.id ? action.payload : item)),
      }
    case "DELETE_RENTA":
      return {
        ...state,
        rentas: state.rentas.filter((item) => item.id !== parseInt(action.payload)),
      }

    default:
      return state
  }
}

interface RentcarContextType {
  data: RentcarData
  dispatch: React.Dispatch<RentcarAction>
  isLoading: boolean
  refreshData: () => Promise<void>
}

const RentcarContext = createContext<RentcarContextType | undefined>(undefined)

export const useRentcar = () => {
  const context = useContext(RentcarContext)
  if (!context) {
    throw new Error("useRentcar must be used within a RentcarProvider")
  }
  return context
}

interface RentcarProviderProps {
  children: ReactNode
}

export const RentcarProvider: React.FC<RentcarProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [data, dispatch] = useReducer(rentcarReducer, {
    tiposVehiculos: [],
    marcas: [],
    modelos: [],
    tiposCombustible: [],
    vehiculos: [],
    clientes: [],
    empleados: [],
    inspecciones: [],
    rentas: [],
  })
  const [isLoading, setIsLoading] = useState(false)

  const refreshData = async () => {
    if (!isAuthenticated) {
      // Si no está autenticado, usar datos vacíos para evitar conflictos
      let emptyData: RentcarData = {
        tiposVehiculos: [],
        marcas: [],
        modelos: [],
        tiposCombustible: [],
        vehiculos: [],
        clientes: [],
        empleados: [],
        inspecciones: [],
        rentas: [],
      }
      // Intentar cargar datos de localStorage si existen
      if (typeof window !== "undefined") {
        const local = localStorage.getItem("rentcar-data")
        if (local) {
          try {
            const parsed = JSON.parse(local)
            if (parsed && Array.isArray(parsed.rentas)) {
              // Reparar rentas activas
              const hoy = new Date().toISOString().split("T")[0]
              parsed.rentas = parsed.rentas.map((r: any) =>
                r.estado === "ACTIVA"
                  ? { ...r, estado: "DEVUELTO", fechaDevolucion: hoy }
                  : r
              )
            }
            emptyData = { ...emptyData, ...parsed }
          } catch (e) {
            // Si hay error, usar datos vacíos
          }
        }
      }
      dispatch({ type: "LOAD_DATA", payload: emptyData })
      return
    }

    setIsLoading(true)
    try {
      const [
        tiposVehiculosRes,
        marcasRes,
        modelosRes,
        tiposCombustibleRes,
        vehiculosRes,
        clientesRes,
        empleadosRes,
        rentasRes,
        inspeccionesRes,
      ] = await Promise.all([
        tiposVehiculoService.getAll(),
        marcasService.getAll(),
        modelosService.getAll(),
        tiposCombustibleService.getAll(),
        vehiculosService.getAll(),
        clientesService.getAll(),
        empleadosService.getAll(),
        rentasService.getAll(),
        inspeccionesService.getAll(),
      ])

      const backendData: RentcarData = {
        tiposVehiculos: tiposVehiculosRes.data || [],
        marcas: marcasRes.data || [],
        modelos: modelosRes.data || [],
        tiposCombustible: tiposCombustibleRes.data || [],
        vehiculos: vehiculosRes.data || [],
        clientes: clientesRes.data || [],
        empleados: empleadosRes.data || [],
        inspecciones: inspeccionesRes.data || [],
        rentas: rentasRes.data || [],
      }

      dispatch({ type: "LOAD_DATA", payload: backendData })
    } catch (error) {
      console.error('Error loading data from backend:', error)
      // En caso de error, mantener datos actuales (no reemplazar con datos vacíos)
      console.log('Manteniendo datos actuales debido a error de red')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      // Limpiar localStorage al autenticarse para evitar conflictos
      if (typeof window !== "undefined") {
        localStorage.removeItem("rentcar-data")
      }
    }
    refreshData()
  }, [isAuthenticated])

  // Auto-refresh cada 5 minutos para mantener datos sincronizados (menos agresivo)
  useEffect(() => {
    if (!isAuthenticated) return

    const interval = setInterval(() => {
      console.log('Auto-refresh ejecutándose...')
      refreshData()
    }, 300000) // 5 minutos (300 segundos)

    return () => clearInterval(interval)
  }, [isAuthenticated])

  return (
    <RentcarContext.Provider value={{ data, dispatch, isLoading, refreshData }}>
      {children}
    </RentcarContext.Provider>
  )
}
