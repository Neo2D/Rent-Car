"use client"

import { useState } from "react"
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
import { Plus, Edit, Trash2, Search, ClipboardCheck, Eye, AlertTriangle, CheckCircle } from "lucide-react"
import { InspeccionForm } from "@/components/inspeccion-form"
import { InspeccionDetails } from "@/components/inspeccion-details"
import type { Inspeccion } from "@/lib/types"

export default function InspeccionesPage() {
  const { data, addInspeccion, updateInspeccion, deleteInspeccion } = useRentcarData()
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [editingInspeccion, setEditingInspeccion] = useState<Inspeccion | null>(null)
  const [selectedInspeccion, setSelectedInspeccion] = useState<Inspeccion | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredInspecciones = data.inspecciones.filter((inspeccion) => {
    const cliente = data.clientes.find((c) => c.id === inspeccion.clienteId)
    const vehiculo = data.vehiculos.find((v) => v.id === inspeccion.vehiculoId)
    const empleado = data.empleados.find((e) => e.id === inspeccion.empleadoId)

    const searchText =
      `${cliente?.nombre} ${vehiculo?.descripcion} ${vehiculo?.noPlaca} ${empleado?.nombre}`.toLowerCase()
    return searchText.includes(searchTerm.toLowerCase())
  })

  const handleAdd = () => {
    setEditingInspeccion(null)
    setIsFormDialogOpen(true)
  }

  const handleEdit = (inspeccion: Inspeccion) => {
    setEditingInspeccion(inspeccion)
    setIsFormDialogOpen(true)
  }

  const handleViewDetails = (inspeccion: Inspeccion) => {
    setSelectedInspeccion(inspeccion)
    setIsDetailsDialogOpen(true)
  }

  const handleFormSubmit = async (inspeccionData: Omit<Inspeccion, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (editingInspeccion) {
        await updateInspeccion({ ...editingInspeccion, ...inspeccionData })
      } else {
        await addInspeccion(inspeccionData)
      }
      setIsFormDialogOpen(false)
      setEditingInspeccion(null)
    } catch (error: any) {
      console.error('Error submitting inspeccion:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al guardar inspección'))
    }
  }

  const inspeccionesActivas = data.inspecciones.length
  const inspeccionesHoy = data.inspecciones.filter((i) => {
    const hoy = new Date().toISOString().split("T")[0]
    const fechaInspeccion = new Date(i.createdAt).toISOString().split("T")[0]
    return fechaInspeccion === hoy
  }).length

  const inspeccionesConProblemas = data.inspecciones.filter(
    (i) =>
      i.tieneRalladuras ||
      !i.tieneGomaRepuesto ||
      !i.tieneGato ||
      i.tieneRoturasCristal ||
      i.estadoGomaDelanteraIzq === 'MALO' ||
      i.estadoGomaDelanteraDer === 'MALO' ||
      i.estadoGomaTraseraIzq === 'MALO' ||
      i.estadoGomaTraseraDer === 'MALO'
  ).length

  const getInspeccionStatus = (inspeccion: Inspeccion) => {
    const tieneProblemas =
      inspeccion.tieneRalladuras ||
      !inspeccion.tieneGomaRepuesto ||
      !inspeccion.tieneGato ||
      inspeccion.tieneRoturasCristal ||
      inspeccion.estadoGomaDelanteraIzq === 'MALO' ||
      inspeccion.estadoGomaDelanteraDer === 'MALO' ||
      inspeccion.estadoGomaTraseraIzq === 'MALO' ||
      inspeccion.estadoGomaTraseraDer === 'MALO'

    if (tieneProblemas) return { text: "Con Problemas", variant: "destructive" as const, icon: AlertTriangle }
    return { text: "Sin Problemas", variant: "default" as const, icon: CheckCircle }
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
                <h1 className="text-3xl font-bold text-foreground">Sistema de Inspecciones</h1>
                <p className="text-muted-foreground">Gestiona las inspecciones previas a la renta de vehículos</p>
              </div>

              <Dialog 
                open={isFormDialogOpen} 
                onOpenChange={(open) => {
                  setIsFormDialogOpen(open)
                  if (!open) {
                    // Limpiar el estado de edición cuando se cierra el diálogo
                    setEditingInspeccion(null)
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Inspección
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl dialog-content-wrapper">
                  <DialogHeader>
                    <DialogTitle>{editingInspeccion ? "Editar" : "Nueva"} Inspección</DialogTitle>
                  </DialogHeader>
                  <InspeccionForm
                    key={editingInspeccion?.id || 'new'}
                    inspeccion={editingInspeccion}
                    onSubmit={handleFormSubmit}
                    onCancel={() => {
                      setIsFormDialogOpen(false)
                      setEditingInspeccion(null)
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Inspecciones</p>
                      <p className="text-2xl font-bold">{data.inspecciones.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Activas</p>
                      <p className="text-2xl font-bold">{inspeccionesActivas}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">Hoy</p>
                      <p className="text-2xl font-bold">{inspeccionesHoy}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Con Problemas</p>
                      <p className="text-2xl font-bold">{inspeccionesConProblemas}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Lista de Inspecciones</CardTitle>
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
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Vehículo</TableHead>
                      <TableHead>Empleado</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInspecciones.map((inspeccion) => {
                      const cliente = data.clientes.find((c) => c.id === inspeccion.clienteId)
                      const vehiculo = data.vehiculos.find((v) => v.id === inspeccion.vehiculoId)
                      const empleado = data.empleados.find((e) => e.id === inspeccion.empleadoId)
                      const renta = data.rentas.find((r) => r.inspeccionId === inspeccion.id)
                      const status = getInspeccionStatus(inspeccion)

                      return (
                        <TableRow key={inspeccion.id}>
                          <TableCell>{new Date(inspeccion.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="font-medium">{cliente?.nombre}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{vehiculo?.descripcion}</p>
                              <p className="text-sm text-muted-foreground">{vehiculo?.noPlaca}</p>
                            </div>
                          </TableCell>
                          <TableCell>{empleado?.nombre}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant} className="flex items-center gap-1 w-fit">
                              <status.icon className="h-3 w-3" />
                              {status.text}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button variant="ghost" size="sm" onClick={() => handleViewDetails(inspeccion)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(inspeccion)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={async () => {
                                  const confirmDelete = confirm(
                                    `¿Estás seguro de que deseas eliminar esta inspección?\n\nCliente: ${cliente?.nombre}\nVehículo: ${vehiculo?.descripcion}\n\nEsta acción no se puede deshacer.`
                                  )
                                  
                                  if (confirmDelete) {
                                    try {
                                      await deleteInspeccion(inspeccion.id)
                                      alert('Inspección eliminada exitosamente')
                                    } catch (error: any) {
                                      console.error('Error deleting inspeccion:', error)
                                      alert(`Error al eliminar inspección: ${error?.message || 'Error desconocido'}`)
                                    }
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>

                {filteredInspecciones.length === 0 && (
                  <div className="text-center py-8">
                    <ClipboardCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No se encontraron inspecciones</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Dialog para detalles de la inspección */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-3xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Detalles de la Inspección</DialogTitle>
          </DialogHeader>
          {selectedInspeccion && <InspeccionDetails inspeccion={selectedInspeccion} />}
        </DialogContent>
      </Dialog>
      </div>
    </AuthGuard>
  )
}
