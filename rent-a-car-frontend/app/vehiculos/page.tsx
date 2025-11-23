"use client"

import { useState } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { getVehiculosDisponibles, getVehiculoStatusInfo } from "@/lib/vehicle-utils"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Search, Car, Eye } from "lucide-react"
import { VehiculoForm } from "@/components/vehiculo-form"
import { VehiculoDetails } from "@/components/vehiculo-details"
import type { Vehiculo } from "@/lib/types"

export default function VehiculosPage() {
  const { data, addVehiculo, updateVehiculo, deleteVehiculo } = useRentcarData()
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [editingVehiculo, setEditingVehiculo] = useState<Vehiculo | null>(null)
  const [selectedVehiculo, setSelectedVehiculo] = useState<Vehiculo | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  // La sincronización se hace automáticamente en las operaciones de rentas
  // El botón manual permite forzar la sincronización cuando sea necesario

  const filteredVehiculos = data.vehiculos.filter((vehiculo) => {
    const marca = data.marcas.find((m) => m.id === vehiculo.marcaId)
    const modelo = data.modelos.find((m) => m.id === vehiculo.modeloId)
    const searchText =
      `${vehiculo.descripcion} ${vehiculo.noPlaca} ${marca?.descripcion} ${modelo?.descripcion}`.toLowerCase()
    return searchText.includes(searchTerm.toLowerCase())
  })

  const handleAdd = () => {
    setEditingVehiculo(null)
    setIsFormDialogOpen(true)
  }

  const handleEdit = (vehiculo: Vehiculo) => {
    setEditingVehiculo(vehiculo)
    setIsFormDialogOpen(true)
  }

  const handleViewDetails = (vehiculo: Vehiculo) => {
    setSelectedVehiculo(vehiculo)
    setIsDetailsDialogOpen(true)
  }

  const handleFormSubmit = async (vehiculoData: Omit<Vehiculo, "id">) => {
    try {
      if (editingVehiculo) {
        await updateVehiculo({ ...editingVehiculo, ...vehiculoData })
      } else {
        await addVehiculo(vehiculoData)
      }
      setIsFormDialogOpen(false)
      setEditingVehiculo(null)
    } catch (error) {
      console.error('Error submitting form:', error)
    }
  }

  const getVehiculoStatus = (vehiculo: Vehiculo) => {
    return getVehiculoStatusInfo(vehiculo, data.rentas)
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
                <h1 className="text-3xl font-bold text-foreground">Gestión de Vehículos</h1>
                <p className="text-muted-foreground">Administra la flota de vehículos disponibles para renta</p>
              </div>

              <div className="flex gap-2">
                <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Vehículo
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl dialog-content-wrapper">
                  <DialogHeader>
                    <DialogTitle>{editingVehiculo ? "Editar" : "Agregar"} Vehículo</DialogTitle>
                  </DialogHeader>
                  <VehiculoForm
                    vehiculo={editingVehiculo}
                    onSubmit={handleFormSubmit}
                    onCancel={() => setIsFormDialogOpen(false)}
                  />
                </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Estadísticas rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="text-2xl font-bold">{data.vehiculos.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">Disponibles</p>
                      <p className="text-2xl font-bold">
                        {getVehiculosDisponibles(data.vehiculos, data.rentas).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">En Renta</p>
                      <p className="text-2xl font-bold">{data.rentas.filter((r) => r.estado === "ACTIVA").length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">Inactivos</p>
                      <p className="text-2xl font-bold">{data.vehiculos.filter((v) => !v.estado).length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Lista de Vehículos</CardTitle>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por descripción, placa, marca..."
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
                      <TableHead>Imagen</TableHead>
                      <TableHead>Vehículo</TableHead>
                      <TableHead>Placa</TableHead>
                      <TableHead>Marca/Modelo</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehiculos.map((vehiculo) => {
                      const marca = data.marcas.find((m) => m.id === vehiculo.marcaId)
                      const modelo = data.modelos.find((m) => m.id === vehiculo.modeloId)
                      const tipoVehiculo = data.tiposVehiculos.find((t) => t.id === vehiculo.tipoVehiculoId)
                      const status = getVehiculoStatus(vehiculo)

                      return (
                        <TableRow key={vehiculo.id}>
                          <TableCell>
                            {vehiculo.imagenUrl ? (
                              <img
                                src={vehiculo.imagenUrl}
                                alt={vehiculo.descripcion}
                                className="w-16 h-16 object-cover rounded-md border border-gray-200"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200">
                                <Car className="h-8 w-8 text-gray-400" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{vehiculo.descripcion}</TableCell>
                          <TableCell>{vehiculo.noPlaca}</TableCell>
                          <TableCell>
                            {marca?.descripcion} {modelo?.descripcion}
                          </TableCell>
                          <TableCell>{tipoVehiculo?.descripcion}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>{status.text}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button variant="ghost" size="sm" onClick={() => handleViewDetails(vehiculo)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(vehiculo)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={async () => {
                                  const confirmDelete = confirm(
                                    `¿Estás seguro de que deseas eliminar el vehículo "${vehiculo.descripcion}" (${vehiculo.noPlaca})?\n\nEsta acción no se puede deshacer.`
                                  )
                                  
                                  if (confirmDelete) {
                                    try {
                                      await deleteVehiculo(vehiculo.id)
                                      alert('Vehículo eliminado exitosamente')
                                    } catch (error: any) {
                                      console.error('Error deleting vehicle:', error)
                                      alert(`Error al eliminar vehículo: ${error?.message || 'Error desconocido'}`)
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

                {filteredVehiculos.length === 0 && (
                  <div className="text-center py-8">
                    <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No se encontraron vehículos</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Dialog para detalles del vehículo */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Detalles del Vehículo</DialogTitle>
          </DialogHeader>
          {selectedVehiculo && <VehiculoDetails vehiculo={selectedVehiculo} />}
        </DialogContent>
      </Dialog>
      </div>
    </AuthGuard>
  )
}
