"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { AuthGuard } from "@/components/auth-guard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Car, 
  Users, 
  UserCheck, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Activity
} from "lucide-react"
import { reportesService } from "@/lib/services"
import { useAuth } from "@/contexts/auth-context"
import { useRentcarData } from "@/hooks/use-rentcar-data"

interface DashboardStats {
  totalVehiculos: number
  vehiculosDisponibles: number
  vehiculosEnRenta: number
  totalClientes: number
  totalEmpleados: number
  rentasActivas: number
  totalRentas: number
  ingresosMes: number
  rentasPorMes: Array<{
    mes: number
    año: number
    cantidad: number
    ingresos: number
  }>
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { data } = useRentcarData()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Datos de fallback para mostrar cuando hay errores
  const fallbackStats: DashboardStats = {
    totalVehiculos: 0,
    vehiculosDisponibles: 0,
    vehiculosEnRenta: 0,
    totalClientes: 0,
    totalEmpleados: 0,
    rentasActivas: 0,
    totalRentas: 0,
    ingresosMes: 0,
    rentasPorMes: []
  }

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await reportesService.getDashboard()
        
        if (response.success && response.data) {
          setStats(response.data)
        } else {
          setError(response.message || 'Error al cargar las estadísticas')
        }
      } catch (error: any) {
        
        // Manejar diferentes tipos de errores
        if (error.response?.status === 429) {
          setError('Demasiadas solicitudes. Por favor, espera un momento y recarga la página.')
        } else if (error.response?.status === 401) {
          setError('Sesión expirada. Por favor, inicia sesión nuevamente.')
        } else if (error.response?.status >= 500) {
          setError('Error del servidor. Por favor, intenta nuevamente más tarde.')
        } else {
          setError('Error al cargar las estadísticas. Verifica tu conexión.')
        }
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()

    // Auto-refresh cada 5 minutos
    const interval = setInterval(() => {
      if (!loading && !error) {
        console.log('🔄 Auto-refresh del dashboard...')
        loadDashboardData()
      }
    }, 5 * 60 * 1000) // 5 minutos

    return () => clearInterval(interval)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP'
    }).format(amount)
  }

  const getMonthName = (month: number) => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]
    return months[month - 1] || 'Desconocido'
  }

  if (loading) {
    return (
      <AuthGuard>
        <div className="flex h-screen bg-background">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
                  <p className="mt-4 text-lg text-muted-foreground">Cargando estadísticas...</p>
                </div>
              </div>
            </main>
          </div>
        </div>
      </AuthGuard>
    )
  }

  const retryLoadDashboard = async () => {
    setError(null)
    setLoading(true)
    
    try {
      const response = await reportesService.getDashboard()
      
      if (response.success && response.data) {
        setStats(response.data)
      } else {
        setError(response.message || 'Error al cargar las estadísticas')
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        setError('Demasiadas solicitudes. Por favor, espera un momento.')
      } else {
        setError('Error al cargar las estadísticas. Verifica tu conexión.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Si hay error pero tenemos datos de fallback, mostrar el dashboard con datos básicos
  const currentStats = stats || fallbackStats

  const vehiculosDisponibilidad = currentStats.totalVehiculos > 0 
    ? (currentStats.vehiculosDisponibles / currentStats.totalVehiculos) * 100 
    : 0

  // Obtener rentas recientes
  const rentasRecientes = data.rentas
    .sort((a, b) => new Date(b.fechaRenta).getTime() - new Date(a.fechaRenta).getTime())
    .slice(0, 10)

  // Obtener rentas tardías
  const isRentaTardia = (renta: any) => {
    if (renta.estado !== "ACTIVA") return false
    const fechaActual = new Date()
    const fechaDevolucionPrevista = new Date(renta.fechaDevolucionPrevista)
    return fechaActual > fechaDevolucionPrevista
  }

  const rentasTardias = data.rentas.filter(r => isRentaTardia(r))

  // Calcular ingresos por mes para el gráfico
  const ingresosPorMes = data.rentas
    .filter(r => r.estado === "DEVUELTO")
    .reduce((acc: any, renta) => {
      const fecha = new Date(renta.fechaRenta)
      const mesAno = `${fecha.getMonth() + 1}/${fecha.getFullYear()}`
      
      if (!acc[mesAno]) {
        acc[mesAno] = { cantidad: 0, total: 0, mes: fecha.getMonth() + 1, ano: fecha.getFullYear() }
      }
      
      acc[mesAno].cantidad++
      acc[mesAno].total += Number(renta.montoTotal || 0)
      
      return acc
    }, {})

  const ingresosMensuales = Object.values(ingresosPorMes)
    .sort((a: any, b: any) => {
      if (a.ano !== b.ano) return b.ano - a.ano
      return b.mes - a.mes
    })
    .slice(0, 6)
    .reverse()

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Banner de error si hay problemas */}
              {error && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                    <div>
                      <p className="text-sm text-yellow-800 font-medium">
                        Problema de conexión detectado
                      </p>
                      <p className="text-sm text-yellow-700">
                        {error}. Mostrando datos básicos. 
                        <button 
                          onClick={retryLoadDashboard}
                          className="ml-1 text-yellow-800 underline hover:no-underline"
                        >
                          Reintentar
                        </button>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Encabezado */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                  <p className="text-muted-foreground">
                    Bienvenido, {user?.nombre}. Aquí tienes un resumen del sistema.
                  </p>
                </div>
                <Badge variant="outline" className="text-sm">
                  <Calendar className="mr-1 h-3 w-3" />
                  {new Date().toLocaleDateString('es-DO')}
                </Badge>
              </div>

              {/* Tarjetas de estadísticas principales */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-blue-900">Vehículos Totales</CardTitle>
                    <Car className="h-5 w-5 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-900">{currentStats.totalVehiculos}</div>
                    <p className="text-xs text-blue-700 mt-1">
                      {currentStats.vehiculosDisponibles} disponibles · {currentStats.vehiculosEnRenta} en renta
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-green-900">Clientes</CardTitle>
                    <Users className="h-5 w-5 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-900">{currentStats.totalClientes}</div>
                    <p className="text-xs text-green-700 mt-1">
                      Clientes registrados
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-purple-900">Empleados</CardTitle>
                    <UserCheck className="h-5 w-5 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-purple-900">{currentStats.totalEmpleados}</div>
                    <p className="text-xs text-purple-700 mt-1">
                      Personal activo
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-emerald-900">Ingresos del Mes</CardTitle>
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-900">{formatCurrency(currentStats.ingresosMes)}</div>
                    <p className="text-xs text-emerald-700 mt-1">
                      Mes actual
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Grid principal - Rentas y estadísticas */}
              <div className="space-y-4">
                {/* Estado de rentas y vehículos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center">
                          <Activity className="mr-2 h-5 w-5 text-blue-600" />
                          Estado de Rentas
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Rentas Activas</span>
                          <Badge variant="default" className="bg-blue-600">{currentStats.rentasActivas}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Total de Rentas</span>
                          <Badge variant="secondary">{currentStats.totalRentas}</Badge>
                        </div>
                        {rentasTardias.length > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Rentas Tardías</span>
                            <Badge variant="destructive">{rentasTardias.length}</Badge>
                          </div>
                        )}
                        <div className="space-y-2 mt-4">
                          <div className="flex justify-between text-xs">
                            <span>Tasa de Finalización</span>
                            <span className="font-medium">
                              {currentStats.totalRentas > 0 
                                ? Math.round(((currentStats.totalRentas - currentStats.rentasActivas) / currentStats.totalRentas) * 100) 
                                : 0}%
                            </span>
                          </div>
                          <Progress 
                            value={currentStats.totalRentas > 0 
                              ? ((currentStats.totalRentas - currentStats.rentasActivas) / currentStats.totalRentas) * 100 
                              : 0} 
                            className="h-2" 
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center">
                          <Car className="mr-2 h-5 w-5 text-green-600" />
                          Disponibilidad Flota
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Disponibles</span>
                          <Badge variant="default" className="bg-green-600">{currentStats.vehiculosDisponibles}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">En Renta</span>
                          <Badge variant="destructive">{currentStats.vehiculosEnRenta}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Total</span>
                          <Badge variant="outline">{currentStats.totalVehiculos}</Badge>
                        </div>
                        <div className="space-y-2 mt-4">
                          <div className="flex justify-between text-xs">
                            <span>Disponibilidad</span>
                            <span className="font-medium">
                              {Math.round(vehiculosDisponibilidad)}%
                            </span>
                          </div>
                          <Progress 
                            value={vehiculosDisponibilidad} 
                            className="h-2" 
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Gráfico de ingresos mensuales */}
                  {ingresosMensuales.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center">
                          <TrendingUp className="mr-2 h-5 w-5 text-emerald-600" />
                          Ingresos Mensuales
                        </CardTitle>
                        <CardDescription>
                          Últimos 6 meses de actividad
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {ingresosMensuales.map((mes: any, index) => {
                            const maxIngreso = Math.max(...ingresosMensuales.map((m: any) => m.total))
                            const porcentaje = (mes.total / maxIngreso) * 100
                            
                            return (
                              <div key={index} className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                  <span className="font-medium">{getMonthName(mes.mes)} {mes.ano}</span>
                                  <div className="text-right">
                                    <p className="font-bold text-emerald-600">{formatCurrency(mes.total)}</p>
                                    <p className="text-xs text-muted-foreground">{mes.cantidad} rentas</p>
                                  </div>
                                </div>
                                <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden">
                                  <div 
                                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500"
                                    style={{ width: `${porcentaje}%` }}
                                  />
                                  <div className="relative h-full flex items-center px-3">
                                    <span className="text-xs font-medium text-white drop-shadow">
                                      {mes.cantidad} {mes.cantidad === 1 ? 'renta' : 'rentas'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                {/* Rentas recientes - Ancho completo */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                      <FileText className="mr-2 h-5 w-5 text-blue-600" />
                      Rentas Recientes
                    </CardTitle>
                    <CardDescription>
                      Últimas 10 rentas registradas
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {rentasRecientes.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        <FileText className="h-16 w-16 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">No hay rentas registradas</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {rentasRecientes.map((renta) => {
                          const cliente = data.clientes.find(c => c.id === renta.clienteId)
                          const vehiculo = data.vehiculos.find(v => v.id === renta.vehiculoId)
                          const isTardia = isRentaTardia(renta)
                          
                          return (
                            <div 
                              key={renta.id} 
                              className={`p-4 rounded-lg border transition-all hover:shadow-md ${
                                isTardia ? 'bg-red-50 border-red-200 hover:bg-red-100' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm truncate" title={cliente?.nombre}>
                                    {cliente?.nombre || 'Cliente N/A'}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate" title={vehiculo?.descripcion}>
                                    {vehiculo?.descripcion || 'Vehículo N/A'}
                                  </p>
                                  {vehiculo?.noPlaca && (
                                    <p className="text-xs text-muted-foreground font-mono mt-1">
                                      {vehiculo.noPlaca}
                                    </p>
                                  )}
                                </div>
                                <Badge 
                                  variant={
                                    isTardia ? "destructive" :
                                    renta.estado === "ACTIVA" ? "default" : 
                                    renta.estado === "DEVUELTO" ? "secondary" : 
                                    "destructive"
                                  }
                                  className="ml-2 shrink-0 text-xs"
                                >
                                  {isTardia ? "Tardía" : renta.estado === "ACTIVA" ? "Activa" : renta.estado === "DEVUELTO" ? "Devuelta" : "Cancelada"}
                                </Badge>
                              </div>
                              <div className="space-y-2 pt-2 border-t border-gray-200">
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center text-muted-foreground">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {new Date(renta.fechaRenta).toLocaleDateString('es-DO')}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {renta.cantidadDias} {renta.cantidadDias === 1 ? 'día' : 'días'}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-muted-foreground">Total:</span>
                                  <span className="font-bold text-emerald-600">
                                    {formatCurrency(Number(renta.montoTotal || 0))}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
