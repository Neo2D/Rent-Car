"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Car as CarIcon, 
  Calendar, 
  MapPin, 
  Shield, 
  Wifi, 
  Luggage, 
  Bike, 
  Baby,
  Fuel,
  Check,
  Clock,
  CreditCard,
  Home,
  Sparkles
} from "lucide-react"
import { vehiculosService } from "@/lib/services"
import type { Vehiculo } from "@/lib/types"

// Definir tipos de add-ons
interface Seguro {
  id: string
  nombre: string
  descripcion: string
  precio: number
  icono: any
}

interface Equipo {
  id: string
  nombre: string
  descripcion: string
  precio: number
  icono: any
}

interface Servicio {
  id: string
  nombre: string
  descripcion: string
  precio: number
  icono: any
}

export default function PagoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const vehiculoId = searchParams.get('vehiculo')
  const pickupDate = searchParams.get('pickup')
  const returnDate = searchParams.get('return')
  const days = parseInt(searchParams.get('days') || '0')

  const [vehiculo, setVehiculo] = useState<Vehiculo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Estados para add-ons seleccionados
  const [segurosSeleccionados, setSegurosSeleccionados] = useState<string[]>([])
  const [equiposSeleccionados, setEquiposSeleccionados] = useState<string[]>([])
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState<string[]>([])

  // Definir seguros disponibles
  const segurosDisponibles: Seguro[] = [
    {
      id: 'robo',
      nombre: 'Seguro contra Robo',
      descripcion: 'Cobertura completa en caso de robo del vehículo',
      precio: 10,
      icono: Shield
    },
    {
      id: 'llantas-cristales',
      nombre: 'Protección Extra de Llantas y Cristales',
      descripcion: 'Protección adicional para llantas, parabrisas y ventanas',
      precio: 8,
      icono: Shield
    }
  ]

  // Definir equipos adicionales
  const equiposDisponibles: Equipo[] = [
    {
      id: 'wifi',
      nombre: 'WiFi Portátil',
      descripcion: 'Hotspot móvil con internet ilimitado',
      precio: 5,
      icono: Wifi
    },
    {
      id: 'portaequipaje',
      nombre: 'Portaequipaje',
      descripcion: 'Portaequipaje para techo del vehículo',
      precio: 7,
      icono: Luggage
    },
    {
      id: 'portabicicleta',
      nombre: 'Portabicicleta',
      descripcion: 'Soporte para transportar hasta 2 bicicletas',
      precio: 8,
      icono: Bike
    },
    {
      id: 'silla-bebe',
      nombre: 'Silla de Bebé',
      descripcion: 'Asiento de seguridad para niños',
      precio: 6,
      icono: Baby
    }
  ]

  // Definir servicios y comodidades
  const serviciosDisponibles: Servicio[] = [
    {
      id: 'gasolina',
      nombre: 'Tanque Lleno Pre-pagado',
      descripcion: 'Recibe el vehículo con tanque lleno y devuélvelo vacío. Sin necesidad de buscar gasolinera',
      precio: 50,
      icono: Fuel
    },
    {
      id: 'recogida-domicilio',
      nombre: 'Recogida de Vehículo a Domicilio',
      descripcion: 'Llevamos el vehículo directamente a tu ubicación. Sin costo adicional por kilometraje en la ciudad',
      precio: 25,
      icono: Home
    },
    {
      id: 'lavado-premium',
      nombre: 'Lavado Premium / Detailing',
      descripcion: 'Servicio completo de limpieza interior y exterior, pulido y protección de pintura',
      precio: 40,
      icono: Sparkles
    }
  ]

  // Cargar información del vehículo
  useEffect(() => {
    const loadVehiculo = async () => {
      if (!vehiculoId) return
      
      try {
        setIsLoading(true)
        const response = await vehiculosService.getById(parseInt(vehiculoId))
        if (response.success && response.data) {
          setVehiculo(response.data)
        }
      } catch (error) {
        console.error('Error cargando vehículo:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadVehiculo()
  }, [vehiculoId])

  // Manejar selección de seguros
  const toggleSeguro = (seguroId: string) => {
    setSegurosSeleccionados(prev => 
      prev.includes(seguroId) 
        ? prev.filter(id => id !== seguroId)
        : [...prev, seguroId]
    )
  }

  // Manejar selección de equipos
  const toggleEquipo = (equipoId: string) => {
    setEquiposSeleccionados(prev => 
      prev.includes(equipoId) 
        ? prev.filter(id => id !== equipoId)
        : [...prev, equipoId]
    )
  }

  // Manejar selección de servicios
  const toggleServicio = (servicioId: string) => {
    setServiciosSeleccionados(prev => 
      prev.includes(servicioId) 
        ? prev.filter(id => id !== servicioId)
        : [...prev, servicioId]
    )
  }

  // Calcular costos
  const costoVehiculo = vehiculo ? vehiculo.montoPorDia * days : 0
  
  const costoSeguros = segurosSeleccionados.reduce((total, seguroId) => {
    const seguro = segurosDisponibles.find(s => s.id === seguroId)
    return total + (seguro ? seguro.precio * days : 0)
  }, 0)

  const costoEquipos = equiposSeleccionados.reduce((total, equipoId) => {
    const equipo = equiposDisponibles.find(e => e.id === equipoId)
    return total + (equipo ? equipo.precio * days : 0)
  }, 0)

  const costoServicios = serviciosSeleccionados.reduce((total, servicioId) => {
    const servicio = serviciosDisponibles.find(s => s.id === servicioId)
    return total + (servicio ? servicio.precio : 0)
  }, 0)

  const subtotal = costoVehiculo + costoSeguros + costoEquipos + costoServicios
  const impuestos = subtotal * 0.18 // 18% de impuestos
  const total = subtotal + impuestos

  const handleProcederPago = () => {
    // Preparar los add-ons seleccionados
    const addonsData = {
      seguros: segurosSeleccionados.map(id => segurosDisponibles.find(s => s.id === id)?.nombre),
      equipos: equiposSeleccionados.map(id => equiposDisponibles.find(e => e.id === id)?.nombre),
      servicios: serviciosSeleccionados.map(id => serviciosDisponibles.find(s => s.id === id)?.nombre)
    }

    // Crear parámetros para la página de procesamiento
    const params = new URLSearchParams({
      vehiculo: vehiculoId?.toString() || '',
      vehiculoNombre: `${vehiculo?.marca?.descripcion} ${vehiculo?.modelo?.descripcion}` || '',
      total: total.toFixed(2),
      pickup: pickupDate || '',
      return: returnDate || '',
      days: days.toString(),
      addons: JSON.stringify(addonsData)
    })

    router.push(`/pago/procesar?${params.toString()}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Cargando información...</p>
        </div>
      </div>
    )
  }

  if (!vehiculo || !pickupDate || !returnDate) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Información Incompleta</h2>
            <p className="text-gray-600 mb-6">No se pudo cargar la información del vehículo o las fechas de renta.</p>
            <Link href="/catalogo">
              <Button>Volver al Catálogo</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/landing" className="flex items-center space-x-2">
              <CarGoLogoNew size={40} color="#2563eb" />
              <span className="text-2xl font-bold text-gray-900">CarGo<span className="text-blue-600">!</span></span>
            </Link>
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <Clock className="h-3 w-3 mr-1" />
              Paso 2 de 3
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={`/catalogo?pickup=${pickupDate}&return=${returnDate}`}>
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al catálogo
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda - Información y Add-ons */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información del Vehículo */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CarIcon className="h-5 w-5" />
                  Vehículo Seleccionado
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Imagen */}
                  <div className="md:w-1/3">
                    {vehiculo.imagenUrl ? (
                      <img
                        src={vehiculo.imagenUrl}
                        alt={vehiculo.descripcion}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                        <CarIcon className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Detalles */}
                  <div className="md:w-2/3 space-y-3">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        {vehiculo.marca?.descripcion} {vehiculo.modelo?.descripcion}
                      </h3>
                      <p className="text-gray-600">{vehiculo.descripcion}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{vehiculo.tipoVehiculo?.descripcion}</Badge>
                      <Badge variant="secondary">{vehiculo.tipoCombustible?.descripcion}</Badge>
                      <Badge variant="secondary">Placa: {vehiculo.noPlaca}</Badge>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="font-medium">Recogida</p>
                          <p className="text-gray-600">
                            {new Date(pickupDate).toLocaleDateString('es-DO', { 
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="font-medium">Devolución</p>
                          <p className="text-gray-600">
                            {new Date(returnDate).toLocaleDateString('es-DO', { 
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">Duración:</span> {days} {days === 1 ? 'día' : 'días'}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">Tarifa base:</span> ${vehiculo.montoPorDia.toLocaleString()} / día
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Seguros */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Seguros y Protección
                </CardTitle>
                <p className="text-sm text-gray-600">Protege tu renta con cobertura adicional</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {segurosDisponibles.map((seguro) => {
                  const Icon = seguro.icono
                  const isSelected = segurosSeleccionados.includes(seguro.id)
                  
                  return (
                    <div
                      key={seguro.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => toggleSeguro(seguro.id)}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSeguro(seguro.id)}
                          className="mt-1"
                        />
                        <Icon className={`h-8 w-8 mt-0.5 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-gray-900">{seguro.nombre}</h4>
                            <span className="text-lg font-bold text-blue-600">
                              ${seguro.precio} <span className="text-sm font-normal text-gray-600">/ día</span>
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{seguro.descripcion}</p>
                          {isSelected && (
                            <p className="text-sm text-blue-600 mt-2 font-medium">
                              Total: ${(seguro.precio * days).toLocaleString()} ({days} días)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            {/* Equipos Adicionales */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Luggage className="h-5 w-5 text-blue-600" />
                  Equipos Adicionales
                </CardTitle>
                <p className="text-sm text-gray-600">Agrega extras para una mejor experiencia</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {equiposDisponibles.map((equipo) => {
                  const Icon = equipo.icono
                  const isSelected = equiposSeleccionados.includes(equipo.id)
                  
                  return (
                    <div
                      key={equipo.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => toggleEquipo(equipo.id)}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleEquipo(equipo.id)}
                          className="mt-1"
                        />
                        <Icon className={`h-8 w-8 mt-0.5 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-gray-900">{equipo.nombre}</h4>
                            <span className="text-lg font-bold text-blue-600">
                              ${equipo.precio} <span className="text-sm font-normal text-gray-600">/ día</span>
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{equipo.descripcion}</p>
                          {isSelected && (
                            <p className="text-sm text-blue-600 mt-2 font-medium">
                              Total: ${(equipo.precio * days).toLocaleString()} ({days} días)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            {/* Servicios y comodidades */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-600" />
                  Servicios y Comodidades
                </CardTitle>
                <p className="text-sm text-gray-600">Mejora tu experiencia con servicios adicionales</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {serviciosDisponibles.map((servicio) => {
                  const Icon = servicio.icono
                  const isSelected = serviciosSeleccionados.includes(servicio.id)
                  
                  return (
                    <div
                      key={servicio.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => toggleServicio(servicio.id)}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleServicio(servicio.id)}
                          className="mt-1"
                        />
                        <Icon className={`h-8 w-8 mt-0.5 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-gray-900">{servicio.nombre}</h4>
                            <span className="text-lg font-bold text-blue-600">
                              ${servicio.precio}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{servicio.descripcion}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* Columna Derecha - Resumen de Compra */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="shadow-xl">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <CardTitle className="text-xl">Resumen de Compra</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {/* Cargo del vehículo */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-700">Renta de Vehículo</span>
                      <span className="font-semibold text-gray-900">${costoVehiculo.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      ${vehiculo.montoPorDia.toLocaleString()} × {days} {days === 1 ? 'día' : 'días'}
                    </p>
                  </div>

                  {/* Seguros seleccionados */}
                  {segurosSeleccionados.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Seguros
                        </h4>
                        {segurosSeleccionados.map(seguroId => {
                          const seguro = segurosDisponibles.find(s => s.id === seguroId)
                          if (!seguro) return null
                          return (
                            <div key={seguroId} className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">{seguro.nombre}</span>
                              <span className="text-gray-900">${(seguro.precio * days).toLocaleString()}</span>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {/* Equipos seleccionados */}
                  {equiposSeleccionados.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Luggage className="h-4 w-4" />
                          Equipos
                        </h4>
                        {equiposSeleccionados.map(equipoId => {
                          const equipo = equiposDisponibles.find(e => e.id === equipoId)
                          if (!equipo) return null
                          return (
                            <div key={equipoId} className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">{equipo.nombre}</span>
                              <span className="text-gray-900">${(equipo.precio * days).toLocaleString()}</span>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {/* Servicios seleccionados */}
                  {serviciosSeleccionados.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          Servicios
                        </h4>
                        {serviciosSeleccionados.map(servicioId => {
                          const servicio = serviciosDisponibles.find(s => s.id === servicioId)
                          if (!servicio) return null
                          return (
                            <div key={servicioId} className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">{servicio.nombre}</span>
                              <span className="text-gray-900">${servicio.precio.toLocaleString()}</span>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  <Separator className="my-4" />

                  {/* Subtotal */}
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Subtotal</span>
                    <span className="font-semibold text-gray-900">${subtotal.toLocaleString()}</span>
                  </div>

                  {/* Impuestos */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Impuestos (18%)</span>
                    <span className="text-gray-900">${impuestos.toFixed(2)}</span>
                  </div>

                  <Separator className="my-4" />

                  {/* Total */}
                  <div className="flex justify-between items-center bg-blue-50 p-4 rounded-lg">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-blue-600">${total.toFixed(2)}</span>
                  </div>

                  {/* Botón de Pago */}
                  <Button
                    onClick={handleProcederPago}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg mt-6"
                    size="lg"
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    Proceder con el Pago
                  </Button>

                  {/* Garantía */}
                  <div className="mt-4 p-3 bg-green-50 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-900">Garantía de Mejor Precio</p>
                        <p className="text-xs text-green-700 mt-1">
                          Cancela gratis hasta 24 horas antes de la recogida
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
