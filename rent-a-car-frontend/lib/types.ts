export interface TipoVehiculo {
  id: number
  descripcion: string
  estado: boolean
}

export interface Marca {
  id: number
  descripcion: string
  estado: boolean
}

export interface Modelo {
  id: number
  marcaId: number
  descripcion: string
  estado: boolean
  marca?: Marca
}

export interface TipoCombustible {
  id: number
  descripcion: string
  estado: boolean
}

export interface Vehiculo {
  id: number
  descripcion: string
  noChasis: string
  noMotor: string
  noPlaca: string
  montoPorDia: number
  imagenUrl?: string
  tipoVehiculoId: number
  marcaId: number
  modeloId: number
  tipoCombustibleId: number
  tipoVehiculo?: TipoVehiculo
  marca?: Marca
  modelo?: Modelo
  tipoCombustible?: TipoCombustible
  estado: boolean
  disponible: boolean
}

export interface Cliente {
  id: number
  nombre: string
  cedula: string
  email: string
  noTarjetaCR: string
  cvv: string
  limiteCrediticio: number
  limiteCredito?: string | number
  tipoPersona: "F" | "J" | "FISICA" | "JURIDICA"
  estado: boolean
}

export interface Empleado {
  id: number
  nombre: string
  cedula: string
  tandaLabor: string
  porcientoComision: number
  fechaIngreso: string
  estado: boolean
}

export interface Inspeccion {
  id: number
  tieneRalladuras: boolean
  cantidadCombustible: string
  tieneGomaRepuesto: boolean
  tieneGato: boolean
  tieneRoturasCristal: boolean
  estadoGomaDelanteraIzq: string
  estadoGomaDelanteraDer: string
  estadoGomaTraseraIzq: string
  estadoGomaTraseraDer: string
  observaciones: string
  tieneMultasActivas: boolean
  tipoMultas?: string
  danosVehiculo?: string
  estado: boolean
  vehiculoId: number
  clienteId: number
  empleadoId: number
  createdAt: string
  updatedAt: string
  vehiculo?: Vehiculo
  cliente?: Cliente
  empleado?: Empleado
  rentas?: Renta[]
}

export interface Renta {
  id: number
  noRenta: string
  fechaRenta: string
  fechaDevolucionPrevista: string
  fechaDevolucion?: string
  montoPorDia: number
  cantidadDias: number
  montoTotal: number
  diasRetraso?: number
  montoCargoTardanza?: number
  cargoPorDiaTardanza?: number
  estado: 'PENDIENTE' | 'ACTIVA' | 'DEVUELTO' | 'CANCELADA'
  comentario?: string
  clienteId: number
  vehiculoId: number
  empleadoId: number
  inspeccionId: number
  cliente?: Cliente
  vehiculo?: Vehiculo
  empleado?: Empleado
}

export interface RentcarData {
  tiposVehiculos: TipoVehiculo[]
  marcas: Marca[]
  modelos: Modelo[]
  tiposCombustible: TipoCombustible[]
  vehiculos: Vehiculo[]
  clientes: Cliente[]
  empleados: Empleado[]
  inspecciones: Inspeccion[]
  rentas: Renta[]
}
