"use client"

import { useState, useEffect } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Edit, Search, FileText, Eye, RotateCcw, DollarSign, Clock, X, AlertTriangle, Trash2 } from "lucide-react"
import { RentaForm } from "@/components/renta-form"
import { RentaDetails } from "@/components/renta-details"
import { DevolucionForm } from "@/components/devolucion-form"
import { CancelRentaDialog } from "@/components/cancel-renta-dialog"
import type { Renta } from "@/lib/types"

export default function RentasPage() {
  const { data, addRenta, updateRenta, deleteRenta, cancelarRenta, syncVehiculoDisponibilidad } = useRentcarData()
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [isDevolucionDialogOpen, setIsDevolucionDialogOpen] = useState(false)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingRenta, setEditingRenta] = useState<Renta | null>(null)
  const [selectedRenta, setSelectedRenta] = useState<Renta | null>(null)
  const [cancelingRenta, setCancelingRenta] = useState<Renta | null>(null)
  const [deletingRenta, setDeletingRenta] = useState<Renta | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("todas")

  // La sincronización se hace automáticamente en las operaciones de rentas
  // No necesitamos useEffect aquí para evitar bucles infinitos

  const filteredRentas = data.rentas.filter((renta) => {
    const cliente = data.clientes.find((c) => c.id === renta.clienteId)
    const vehiculo = data.vehiculos.find((v) => v.id === renta.vehiculoId)
    const empleado = data.empleados.find((e) => e.id === renta.empleadoId)

    const searchText =
      `${cliente?.nombre} ${vehiculo?.descripcion} ${vehiculo?.noPlaca} ${empleado?.nombre}`.toLowerCase()
    const matchesSearch = searchText.includes(searchTerm.toLowerCase())

    const matchesTab =
      activeTab === "todas" ||
      (activeTab === "pendientes" && renta.estado === "PENDIENTE") ||
      (activeTab === "activas" && renta.estado === "ACTIVA" && !isRentaTardia(renta)) ||
      (activeTab === "tardias" && isRentaTardia(renta)) ||
      (activeTab === "devueltas" && renta.estado === "DEVUELTO") ||
      (activeTab === "canceladas" && renta.estado === "CANCELADA")

    return matchesSearch && matchesTab
  })

  const handleAdd = () => {
    setEditingRenta(null)
    setIsFormDialogOpen(true)
  }

  const handleEdit = (renta: Renta) => {
    setEditingRenta(renta)
    setIsFormDialogOpen(true)
  }

  const handleViewDetails = (renta: Renta) => {
    setSelectedRenta(renta)
    setIsDetailsDialogOpen(true)
  }

  const handleDevolucion = (renta: Renta) => {
    setSelectedRenta(renta)
    setIsDevolucionDialogOpen(true)
  }

  const handleCancelar = (renta: Renta) => {
    setCancelingRenta(renta)
    setIsCancelDialogOpen(true)
  }

  const handleDelete = (renta: Renta) => {
    setDeletingRenta(renta)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmCancel = async (comentario?: string) => {
    if (!cancelingRenta) return

    try {
      const rentaCancelada = {
        ...cancelingRenta,
        estado: "CANCELADA" as const,
        fechaDevolucion: new Date().toISOString().split('T')[0],
        comentario: comentario || cancelingRenta.comentario
      }
      
      await updateRenta(rentaCancelada)
      alert('Renta cancelada exitosamente')
    } catch (error: any) {
      console.error('Error cancelando renta:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al cancelar renta'))
    } finally {
      setCancelingRenta(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingRenta) return

    try {
      await deleteRenta(deletingRenta.id)
      setIsDeleteDialogOpen(false)
      alert('Renta eliminada exitosamente')
    } catch (error: any) {
      console.error('Error eliminando renta:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al eliminar renta'))
    } finally {
      setDeletingRenta(null)
    }
  }

  const handleFormSubmit = async (rentaData: Omit<Renta, "id" | "estado" | "montoTotal" | "inspeccionId" | "createdAt" | "updatedAt" | "cliente" | "vehiculo" | "empleado" | "fechaDevolucion">) => {
    try {
      if (editingRenta) {
        await updateRenta({ ...editingRenta, ...rentaData })
      } else {
        await addRenta(rentaData)
      }
      setIsFormDialogOpen(false)
      setEditingRenta(null)
    } catch (error: any) {
      console.error('Error submitting renta:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al guardar renta'))
    }
  }

  const handleDevolucionSubmit = async (rentaData: Renta) => {
    try {
      await updateRenta(rentaData)
      setIsDevolucionDialogOpen(false)
      setSelectedRenta(null)
    } catch (error: any) {
      console.error('Error submitting devolucion:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al procesar devolución'))
    }
  }

  // Función para verificar si una renta está tardía
  const isRentaTardia = (renta: Renta) => {
    if (renta.estado !== "ACTIVA") return false
    
    const fechaActual = new Date()
    const fechaDevolucionPrevista = new Date(renta.fechaDevolucionPrevista)
    
    // Si la fecha actual es mayor a la fecha de devolución prevista, está tardía
    return fechaActual > fechaDevolucionPrevista
  }

  // Función para calcular días de retraso
  const calcularDiasRetraso = (renta: Renta) => {
    if (!isRentaTardia(renta)) return 0
    
    const fechaActual = new Date()
    const fechaDevolucionPrevista = new Date(renta.fechaDevolucionPrevista)
    const diferencia = fechaActual.getTime() - fechaDevolucionPrevista.getTime()
    const dias = Math.ceil(diferencia / (1000 * 3600 * 24))
    
    return dias
  }

  const rentasPendientes = data.rentas.filter((r) => r.estado === "PENDIENTE").length
  const rentasActivas = data.rentas.filter((r) => r.estado === "ACTIVA" && !isRentaTardia(r)).length
  const rentasTardias = data.rentas.filter((r) => isRentaTardia(r)).length
  const rentasDevueltas = data.rentas.filter((r) => r.estado === "DEVUELTO").length
  const ingresosMes = data.rentas
    .filter((r) => {
      const fechaRenta = new Date(r.fechaRenta)
      const hoy = new Date()
      return (
        r.estado === "DEVUELTO" &&
        fechaRenta.getMonth() === hoy.getMonth() &&
        fechaRenta.getFullYear() === hoy.getFullYear()
      )
    })
    .reduce((total, r) => total + r.montoPorDia * r.cantidadDias, 0)

  const getEstadoBadge = (renta: Renta) => {
    // Verificar si la renta está tardía
    if (isRentaTardia(renta)) {
      return <Badge variant="destructive">Tardía</Badge>
    }

    switch (renta.estado) {
      case "PENDIENTE":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">Pendiente</Badge>
      case "ACTIVA":
        return <Badge variant="default">Activa</Badge>
      case "DEVUELTO":
        return <Badge variant="secondary">Devuelta</Badge>
      case "CANCELADA":
        return <Badge variant="destructive">Cancelada</Badge>
      default:
        return <Badge variant="outline">{renta.estado}</Badge>
    }
  }

  const calcularDiasTranscurridos = (fechaRenta: string) => {
    const inicio = new Date(fechaRenta)
    const hoy = new Date()
    const diferencia = hoy.getTime() - inicio.getTime()
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24))
  }

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background">
        <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Sistema de Rentas</h1>
                <p className="text-muted-foreground">Gestiona el proceso de renta y devolución de vehículos</p>
              </div>

              <Dialog 
                open={isFormDialogOpen} 
                onOpenChange={(open) => {
                  setIsFormDialogOpen(open)
                  if (!open) {
                    setEditingRenta(null)
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Renta
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl dialog-content-wrapper">
                  <DialogHeader>
                    <DialogTitle>{editingRenta ? "Editar" : "Nueva"} Renta</DialogTitle>
                  </DialogHeader>
                  <RentaForm
                    key={editingRenta?.id || 'new'}
                    renta={editingRenta}
                    onSubmit={handleFormSubmit}
                    onCancel={() => {
                      setIsFormDialogOpen(false)
                      setEditingRenta(null)
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Rentas</p>
                      <p className="text-2xl font-bold">{data.rentas.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Pendientes</p>
                      <p className="text-2xl font-bold">{rentasPendientes}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Activas</p>
                      <p className="text-2xl font-bold">{rentasActivas}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Tardías</p>
                      <p className="text-2xl font-bold">{rentasTardias}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Devueltas</p>
                      <p className="text-2xl font-bold">{rentasDevueltas}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ingresos del Mes</p>
                      <p className="text-2xl font-bold">${ingresosMes.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Gestión de Rentas</CardTitle>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por cliente, vehículo..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="todas">Todas</TabsTrigger>
                    <TabsTrigger value="pendientes">Pendientes</TabsTrigger>
                    <TabsTrigger value="activas">Activas</TabsTrigger>
                    <TabsTrigger value="tardias">Tardías</TabsTrigger>
                    <TabsTrigger value="devueltas">Devueltas</TabsTrigger>
                    <TabsTrigger value="canceladas">Canceladas</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab}>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Vehículo</TableHead>
                          <TableHead>Fecha Renta</TableHead>
                          <TableHead>Días</TableHead>
                          <TableHead>Monto Total</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRentas.map((renta) => {
                          const cliente = data.clientes.find((c) => c.id === renta.clienteId)
                          const vehiculo = data.vehiculos.find((v) => v.id === renta.vehiculoId)
                          const diasTranscurridos =
                            renta.estado === "ACTIVA" ? calcularDiasTranscurridos(renta.fechaRenta) : renta.cantidadDias
                          const montoBase = renta.montoPorDia * diasTranscurridos
                          const montoCargoTardanza = renta.montoCargoTardanza || 0
                          const montoTotal = montoBase + montoCargoTardanza

                          return (
                            <TableRow key={renta.id}>
                              <TableCell className="font-medium">{cliente?.nombre}</TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{vehiculo?.descripcion}</p>
                                  <p className="text-sm text-muted-foreground">{vehiculo?.noPlaca}</p>
                                </div>
                              </TableCell>
                              <TableCell>{new Date(renta.fechaRenta).toLocaleDateString()}</TableCell>
                              <TableCell>
                                {renta.estado === "ACTIVA" ? (
                                  <div>
                                    <p>{diasTranscurridos} días</p>
                                    {isRentaTardia(renta) ? (
                                      <p className="text-xs text-red-600 font-medium">
                                        {calcularDiasRetraso(renta)} días de retraso
                                      </p>
                                    ) : (
                                      <p className="text-xs text-muted-foreground">transcurridos</p>
                                    )}
                                  </div>
                                ) : (
                                  `${renta.cantidadDias} días`
                                )}
                              </TableCell>
                              <TableCell className="font-semibold">
                                <div>
                                  ${montoTotal.toLocaleString()}
                                  {renta.montoCargoTardanza && renta.montoCargoTardanza > 0 && (
                                    <div className="text-xs text-red-600 font-medium mt-1">
                                      Incluye ${renta.montoCargoTardanza.toLocaleString()} por tardanza ({renta.diasRetraso || 0} días)
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>{getEstadoBadge(renta)}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end space-x-2">
                                  <Button variant="ghost" size="sm" onClick={() => handleViewDetails(renta)}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  {(renta.estado === "ACTIVA" || isRentaTardia(renta)) && (
                                    <>
                                      <Button variant="ghost" size="sm" onClick={() => handleDevolucion(renta)}>
                                        <RotateCcw className="h-4 w-4" />
                                      </Button>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => handleCancelar(renta)}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </>
                                  )}
                                  {renta.estado === "PENDIENTE" && (
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      onClick={() => handleDelete(renta)}
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                      title="Eliminar renta pendiente"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  )}
                                  {renta.estado !== "DEVUELTO" && renta.estado !== "CANCELADA" && (
                                    <Button variant="ghost" size="sm" onClick={() => handleEdit(renta)}>
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>

                    {filteredRentas.length === 0 && (
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No se encontraron rentas</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Dialog para detalles de la renta */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-3xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Detalles de la Renta</DialogTitle>
          </DialogHeader>
          {selectedRenta && <RentaDetails renta={selectedRenta} />}
        </DialogContent>
      </Dialog>

      {/* Dialog para devolución */}
      <Dialog open={isDevolucionDialogOpen} onOpenChange={setIsDevolucionDialogOpen}>
        <DialogContent className="max-w-2xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Procesar Devolución</DialogTitle>
          </DialogHeader>
          {selectedRenta && (
            <DevolucionForm
              renta={selectedRenta}
              onSubmit={handleDevolucionSubmit}
              onCancel={() => setIsDevolucionDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog para cancelar renta */}
      <CancelRentaDialog
        renta={cancelingRenta}
        isOpen={isCancelDialogOpen}
        onClose={() => {
          setIsCancelDialogOpen(false)
          setCancelingRenta(null)
        }}
        onConfirm={handleConfirmCancel}
        clienteNombre={cancelingRenta ? data.clientes.find(c => c.id === cancelingRenta.clienteId)?.nombre : undefined}
        vehiculoDescripcion={cancelingRenta ? data.vehiculos.find(v => v.id === cancelingRenta.vehiculoId)?.descripcion : undefined}
      />

      {/* Dialog para eliminar renta pendiente */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Renta Pendiente</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              ¿Estás seguro de que deseas eliminar esta renta pendiente? Esta acción no se puede deshacer.
            </p>
            {deletingRenta && (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm">
                  <strong>Cliente:</strong> {data.clientes.find(c => c.id === deletingRenta.clienteId)?.nombre}
                </p>
                <p className="text-sm">
                  <strong>Vehículo:</strong> {data.vehiculos.find(v => v.id === deletingRenta.vehiculoId)?.descripcion}
                </p>
                <p className="text-sm">
                  <strong>Fecha:</strong> {new Date(deletingRenta.fechaRenta).toLocaleDateString('es-DO')} - {new Date(deletingRenta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDeleteDialogOpen(false)
                  setDeletingRenta(null)
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={handleConfirmDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </AuthGuard>
  )
}
