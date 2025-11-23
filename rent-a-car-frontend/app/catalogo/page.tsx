"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube, Car as CarIcon, Fuel, Gauge } from "lucide-react"
import { getVehiculosDisponiblesEnFechas } from "@/lib/vehicle-utils"
import type { Vehiculo, TipoVehiculo, Marca, Modelo, TipoCombustible, Renta } from "@/lib/types"
import {
  tiposVehiculoService,
  marcasService,
  modelosService,
  tiposCombustibleService,
  vehiculosService,
  rentasService,
} from "@/lib/services"

export default function CatalogoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pickupDate = searchParams.get('pickup')
  const returnDate = searchParams.get('return')

  // Estados para los datos
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])
  const [tiposVehiculo, setTiposVehiculo] = useState<TipoVehiculo[]>([])
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [modelos, setModelos] = useState<Modelo[]>([])
  const [tiposCombustible, setTiposCombustible] = useState<TipoCombustible[]>([])
  const [rentas, setRentas] = useState<Renta[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Estados para filtros
  const [selectedTipoVehiculo, setSelectedTipoVehiculo] = useState<string>("all")
  const [selectedMarca, setSelectedMarca] = useState<string>("all")
  const [selectedModelo, setSelectedModelo] = useState<string>("all")
  const [selectedTipoCombustible, setSelectedTipoCombustible] = useState<string>("all")

  // Cargar datos al montar el componente
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const [
          vehiculosRes,
          tiposVehiculoRes,
          marcasRes,
          modelosRes,
          tiposCombustibleRes,
          rentasRes,
        ] = await Promise.all([
          vehiculosService.getAll(),
          tiposVehiculoService.getAll(),
          marcasService.getAll(),
          modelosService.getAll(),
          tiposCombustibleService.getAll(),
          rentasService.getAll(),
        ])

        if (vehiculosRes.success && vehiculosRes.data) {
          setVehiculos(vehiculosRes.data)
        }
        if (tiposVehiculoRes.success && tiposVehiculoRes.data) {
          setTiposVehiculo(tiposVehiculoRes.data)
        }
        if (marcasRes.success && marcasRes.data) {
          setMarcas(marcasRes.data)
        }
        if (modelosRes.success && modelosRes.data) {
          setModelos(modelosRes.data)
        }
        if (tiposCombustibleRes.success && tiposCombustibleRes.data) {
          setTiposCombustible(tiposCombustibleRes.data)
        }
        if (rentasRes.success && rentasRes.data) {
          setRentas(rentasRes.data)
        }
      } catch (error) {
        console.error('Error cargando datos del catálogo:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // Mostrar loader mientras se cargan los datos
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Cargando vehículos disponibles...</p>
        </div>
      </div>
    )
  }

  // Calcular días de renta
  const calculateDays = () => {
    if (pickupDate && returnDate) {
      const pickup = new Date(pickupDate)
      const returnD = new Date(returnDate)
      const diffTime = Math.abs(returnD.getTime() - pickup.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays
    }
    return 0
  }

  const days = calculateDays()

  // Obtener vehículos disponibles para las fechas seleccionadas
  const vehiculosDisponibles = pickupDate && returnDate
    ? getVehiculosDisponiblesEnFechas(vehiculos, rentas, pickupDate, returnDate)
    : vehiculos.filter(v => v.estado)

  // Aplicar filtros
  const vehiculosFiltrados = vehiculosDisponibles.filter(vehiculo => {
    if (selectedTipoVehiculo !== "all" && vehiculo.tipoVehiculoId !== parseInt(selectedTipoVehiculo)) {
      return false
    }
    if (selectedMarca !== "all" && vehiculo.marcaId !== parseInt(selectedMarca)) {
      return false
    }
    if (selectedModelo !== "all" && vehiculo.modeloId !== parseInt(selectedModelo)) {
      return false
    }
    if (selectedTipoCombustible !== "all" && vehiculo.tipoCombustibleId !== parseInt(selectedTipoCombustible)) {
      return false
    }
    return true
  })

  // Obtener modelos de la marca seleccionada
  const modelosDeMarcaSeleccionada = selectedMarca !== "all" 
    ? modelos.filter(m => m.marcaId === parseInt(selectedMarca))
    : modelos

  const handleSeleccionarVehiculo = (vehiculoId: number) => {
    if (!pickupDate || !returnDate) {
      alert("Por favor selecciona las fechas de renta")
      router.push('/landing')
      return
    }
    
    // Redirigir a la página de pago con los parámetros necesarios
    router.push(`/pago?vehiculo=${vehiculoId}&pickup=${pickupDate}&return=${returnDate}&days=${days}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/landing" className="flex items-center space-x-2">
              <CarGoLogoNew size={40} color="#2563eb" />
              <span className="text-2xl font-bold text-gray-900">CarGo<span className="text-blue-600">!</span></span>
            </Link>

            {/* Navigation */}
            <div className="flex items-center space-x-4 md:space-x-8">
              <nav className="flex items-center space-x-4 md:space-x-8">
                <Link href="/landing" className="text-xs md:text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                  Inicio
                </Link>
              </nav>

              {/* Login Button */}
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm px-3 md:px-4 py-2">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Información de fechas */}
        {pickupDate && returnDate && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-sm text-gray-600">Fecha de recogida</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(pickupDate).toLocaleDateString('es-DO', { 
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <div className="text-2xl text-blue-600">→</div>
                <div>
                  <p className="text-sm text-gray-600">Fecha de devolución</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(returnDate).toLocaleDateString('es-DO', { 
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              <div className="bg-blue-600 text-white px-6 py-3 rounded-lg">
                <p className="text-sm">Duración</p>
                <p className="text-2xl font-bold">{days} {days === 1 ? 'día' : 'días'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Título */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Selecciona un vehículo</h1>
          <p className="text-gray-600">
            {vehiculosFiltrados.length} {vehiculosFiltrados.length === 1 ? 'vehículo disponible' : 'vehículos disponibles'}
          </p>
        </div>

        {/* Filtros */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Filtro Tipo de Vehículo */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Tipo de Vehículo
                </label>
                <Select value={selectedTipoVehiculo} onValueChange={setSelectedTipoVehiculo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {tiposVehiculo.filter(t => t.estado).map(tipo => (
                      <SelectItem key={tipo.id} value={tipo.id.toString()}>
                        {tipo.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro Marca */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Marca
                </label>
                <Select 
                  value={selectedMarca} 
                  onValueChange={(value) => {
                    setSelectedMarca(value)
                    setSelectedModelo("all") // Reset modelo cuando cambia la marca
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {marcas.filter(m => m.estado).map(marca => (
                      <SelectItem key={marca.id} value={marca.id.toString()}>
                        {marca.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro Modelo */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Modelo
                </label>
                <Select value={selectedModelo} onValueChange={setSelectedModelo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {modelosDeMarcaSeleccionada.filter(m => m.estado).map(modelo => (
                      <SelectItem key={modelo.id} value={modelo.id.toString()}>
                        {modelo.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtro Tipo de Combustible */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Combustible
                </label>
                <Select value={selectedTipoCombustible} onValueChange={setSelectedTipoCombustible}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {tiposCombustible.filter(t => t.estado).map(tipo => (
                      <SelectItem key={tipo.id} value={tipo.id.toString()}>
                        {tipo.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Botón para limpiar filtros */}
            {(selectedTipoVehiculo !== "all" || selectedMarca !== "all" || selectedModelo !== "all" || selectedTipoCombustible !== "all") && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedTipoVehiculo("all")
                    setSelectedMarca("all")
                    setSelectedModelo("all")
                    setSelectedTipoCombustible("all")
                  }}
                >
                  Limpiar filtros
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Grid de Vehículos */}
        {vehiculosFiltrados.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehiculosFiltrados.map((vehiculo) => {
              const tipoVehiculo = tiposVehiculo.find(t => t.id === vehiculo.tipoVehiculoId)
              const marca = marcas.find(m => m.id === vehiculo.marcaId)
              const modelo = modelos.find(m => m.id === vehiculo.modeloId)
              const tipoCombustible = tiposCombustible.find(t => t.id === vehiculo.tipoCombustibleId)
              const montoTotal = vehiculo.montoPorDia * days

              return (
                <Card key={vehiculo.id} className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-0 shadow-lg group">
                  {/* Contenedor de imagen mejorado */}
                  <div className="relative aspect-[4/3] bg-gradient-to-br from-blue-50 to-gray-50 overflow-hidden">
                    {vehiculo.imagenUrl ? (
                      <img
                        src={vehiculo.imagenUrl}
                        alt={vehiculo.descripcion}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <CarIcon className="h-20 w-20 text-gray-400" />
                      </div>
                    )}
                    {/* Badge de tipo de vehículo */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md">
                      <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                        <CarIcon className="h-3 w-3" />
                        {tipoVehiculo?.descripcion}
                      </span>
                    </div>
                  </div>
                  
                  <CardContent className="p-5">
                    {/* Título */}
                    <div className="mb-3">
                      <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">
                        {marca?.descripcion} {modelo?.descripcion}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-1">{vehiculo.descripcion}</p>
                    </div>

                    {/* Especificaciones en badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                        <Fuel className="h-3.5 w-3.5 text-gray-600" />
                        <span className="text-xs font-medium text-gray-700">{tipoCombustible?.descripcion}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-lg">
                        <Gauge className="h-3.5 w-3.5 text-blue-600" />
                        <span className="text-xs font-medium text-blue-700">Automático</span>
                      </div>
                    </div>

                    {/* Precio destacado */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-4">
                      <div className="flex items-baseline justify-between mb-1">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-blue-600">
                            ${vehiculo.montoPorDia.toLocaleString()}
                          </span>
                          <span className="text-sm text-gray-600">/ día</span>
                        </div>
                      </div>
                      {days > 0 && (
                        <div className="text-sm text-gray-700 mt-2 pt-2 border-t border-blue-100">
                          <span className="text-gray-600">Total {days} {days === 1 ? 'día' : 'días'}:</span>
                          <span className="font-bold text-gray-900 ml-2">
                            ${montoTotal.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Botón Seleccionar mejorado */}
                    <Button
                      onClick={() => handleSeleccionarVehiculo(vehiculo.id)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 rounded-lg shadow-md hover:shadow-lg transition-all"
                    >
                      Seleccionar Vehículo
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <CarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay vehículos disponibles
            </h3>
            <p className="text-gray-600 mb-6">
              No se encontraron vehículos que coincidan con los filtros seleccionados.
            </p>
            <Link href="/landing">
              <Button variant="outline">
                Volver a seleccionar fechas
              </Button>
            </Link>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo y descripción */}
            <div className="col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <CarGoLogoNew size={32} color="#ffffff" />
                <span className="text-xl font-bold">CarGo!</span>
              </div>
              <p className="text-gray-400 text-sm">
                Tu mejor opción para rentar vehículos de calidad. Servicio confiable y precios competitivos.
              </p>
            </div>

            {/* Información de contacto */}
            <div>
              <h3 className="font-semibold text-lg mb-4">Contacto</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-gray-400 text-sm">
                  <MapPin className="h-4 w-4" />
                  Santo Domingo, República Dominicana
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-sm">
                  <Phone className="h-4 w-4" />
                  +996 247-1680
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-sm">
                  <Mail className="h-4 w-4" />
                  info@cargo.com
                </li>
              </ul>
            </div>

            {/* Enlaces rápidos */}
            <div>
              <h3 className="font-semibold text-lg mb-4">Enlaces</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/landing" className="text-gray-400 hover:text-white text-sm transition-colors">
                    Inicio
                  </Link>
                </li>
                <li>
                  <Link href="/catalogo" className="text-gray-400 hover:text-white text-sm transition-colors">
                    Catálogo
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">
                    Login Empleados
                  </Link>
                </li>
              </ul>
            </div>

            {/* Redes sociales */}
            <div>
              <h3 className="font-semibold text-lg mb-4">Síguenos</h3>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Facebook className="h-6 w-6" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Instagram className="h-6 w-6" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Youtube className="h-6 w-6" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2025 CarGo! Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
