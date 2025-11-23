import type { Vehiculo, Renta } from './types'

/**
 * Determina si un vehículo está disponible para renta
 * @param vehiculo - El vehículo a verificar
 * @param rentas - Lista de todas las rentas
 * @param excludeRentaId - ID de renta a excluir de la verificación (útil para edición)
 * @returns true si el vehículo está disponible, false en caso contrario
 */
export const isVehiculoDisponible = (
  vehiculo: Vehiculo, 
  rentas: Renta[], 
  excludeRentaId?: number
): boolean => {
  // Si el vehículo no está activo, no está disponible
  if (!vehiculo.estado) {
    return false
  }

  // Verificar si hay alguna renta activa para este vehículo
  const rentaActiva = rentas.find(r => 
    r.vehiculoId === vehiculo.id && 
    r.estado === "ACTIVA" &&
    (excludeRentaId ? r.id !== excludeRentaId : true)
  )

  // Si hay una renta activa, el vehículo no está disponible
  return !rentaActiva
}

/**
 * Verifica si un vehículo está disponible para un rango de fechas específico
 * @param vehiculo - El vehículo a verificar
 * @param rentas - Lista de todas las rentas
 * @param fechaInicio - Fecha de inicio del rango
 * @param fechaFin - Fecha de fin del rango
 * @param excludeRentaId - ID de renta a excluir de la verificación
 * @returns true si el vehículo está disponible en ese rango, false en caso contrario
 */
export const isVehiculoDisponibleEnFechas = (
  vehiculo: Vehiculo,
  rentas: Renta[],
  fechaInicio: string,
  fechaFin: string,
  excludeRentaId?: number
): boolean => {
  // Si el vehículo no está activo, no está disponible
  if (!vehiculo.estado) {
    return false
  }

  // Si no hay fechas proporcionadas, usar la verificación normal
  if (!fechaInicio || !fechaFin) {
    return isVehiculoDisponible(vehiculo, rentas, excludeRentaId)
  }

  const inicio = new Date(fechaInicio)
  const fin = new Date(fechaFin)

  // Verificar si hay conflictos con rentas activas o pendientes
  const tieneConflicto = rentas.some(renta => {
    // Excluir la renta actual si se está editando
    if (excludeRentaId && renta.id === excludeRentaId) {
      return false
    }

    // Solo verificar rentas activas o pendientes
    if (renta.estado !== 'ACTIVA' && renta.estado !== 'PENDIENTE') {
      return false
    }

    // Si el vehículo no coincide, no hay conflicto
    if (renta.vehiculoId !== vehiculo.id) {
      return false
    }

    const rentaInicio = new Date(renta.fechaRenta)
    const rentaFin = new Date(renta.fechaDevolucionPrevista)

    // Verificar si hay solapamiento de fechas
    // Dos rangos se solapan si:
    // - El inicio de uno es antes del fin del otro Y
    // - El fin de uno es después del inicio del otro
    // Usamos < en lugar de <= para permitir rentas consecutivas (devuelve el 16, nueva renta empieza el 17)
    const haySolapamiento = inicio < rentaFin && fin > rentaInicio
    
    return haySolapamiento
  })

  return !tieneConflicto
}

/**
 * Obtiene la lista de vehículos disponibles
 * @param vehiculos - Lista de todos los vehículos
 * @param rentas - Lista de todas las rentas
 * @param excludeRentaId - ID de renta a excluir de la verificación
 * @returns Lista de vehículos disponibles
 */
export const getVehiculosDisponibles = (
  vehiculos: Vehiculo[], 
  rentas: Renta[], 
  excludeRentaId?: number
): Vehiculo[] => {
  return vehiculos.filter(vehiculo => 
    isVehiculoDisponible(vehiculo, rentas, excludeRentaId)
  )
}

/**
 * Obtiene la lista de vehículos disponibles para un rango de fechas
 * @param vehiculos - Lista de todos los vehículos
 * @param rentas - Lista de todas las rentas
 * @param fechaInicio - Fecha de inicio del rango
 * @param fechaFin - Fecha de fin del rango
 * @param excludeRentaId - ID de renta a excluir de la verificación
 * @returns Lista de vehículos disponibles en ese rango
 */
export const getVehiculosDisponiblesEnFechas = (
  vehiculos: Vehiculo[],
  rentas: Renta[],
  fechaInicio: string,
  fechaFin: string,
  excludeRentaId?: number
): Vehiculo[] => {
  return vehiculos.filter(vehiculo =>
    isVehiculoDisponibleEnFechas(vehiculo, rentas, fechaInicio, fechaFin, excludeRentaId)
  )
}

/**
 * Actualiza el estado de disponibilidad de un vehículo basado en las rentas
 * @param vehiculo - El vehículo a actualizar
 * @param rentas - Lista de todas las rentas
 * @returns El vehículo con el estado de disponibilidad actualizado
 */
export const updateVehiculoDisponibilidad = (
  vehiculo: Vehiculo, 
  rentas: Renta[]
): Vehiculo => {
  const disponible = isVehiculoDisponible(vehiculo, rentas)
  
  return {
    ...vehiculo,
    disponible
  }
}

/**
 * Actualiza la disponibilidad de todos los vehículos
 * @param vehiculos - Lista de todos los vehículos
 * @param rentas - Lista de todas las rentas
 * @returns Lista de vehículos con disponibilidad actualizada
 */
export const updateAllVehiculosDisponibilidad = (
  vehiculos: Vehiculo[], 
  rentas: Renta[]
): Vehiculo[] => {
  return vehiculos.map(vehiculo => 
    updateVehiculoDisponibilidad(vehiculo, rentas)
  )
}

/**
 * Obtiene el estado de disponibilidad de un vehículo como texto
 * @param vehiculo - El vehículo a verificar
 * @param rentas - Lista de todas las rentas
 * @returns Objeto con texto y variante del badge
 */
export const getVehiculoStatusInfo = (
  vehiculo: Vehiculo, 
  rentas: Renta[]
): { text: string; variant: "default" | "secondary" | "destructive" } => {
  if (!vehiculo.estado) {
    return { text: "Inactivo", variant: "secondary" }
  }
  
  const disponible = isVehiculoDisponible(vehiculo, rentas)
  if (!disponible) {
    return { text: "En Renta", variant: "destructive" }
  }
  
  return { text: "Disponible", variant: "default" }
}
