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
import { Plus, Edit, Trash2, Search, UserCheck, Eye, Clock } from "lucide-react"
import { EmpleadoForm } from "@/components/empleado-form"
import { EmpleadoDetails } from "@/components/empleado-details"
import type { Empleado } from "@/lib/types"

export default function EmpleadosPage() {
  const { data, addEmpleado, updateEmpleado, deleteEmpleado } = useRentcarData()
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [editingEmpleado, setEditingEmpleado] = useState<Empleado | null>(null)
  const [selectedEmpleado, setSelectedEmpleado] = useState<Empleado | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredEmpleados = data.empleados.filter((empleado) => {
    const searchText = `${empleado.nombre} ${empleado.cedula} ${empleado.tandaLabor}`.toLowerCase()
    return searchText.includes(searchTerm.toLowerCase())
  })

  const handleAdd = () => {
    setEditingEmpleado(null)
    setIsFormDialogOpen(true)
  }

  const handleEdit = (empleado: Empleado) => {
    setEditingEmpleado(empleado)
    setIsFormDialogOpen(true)
  }

  const handleViewDetails = (empleado: Empleado) => {
    setSelectedEmpleado(empleado)
    setIsDetailsDialogOpen(true)
  }

  const handleFormSubmit = (empleadoData: Omit<Empleado, "id">) => {
    if (editingEmpleado) {
      updateEmpleado({ ...editingEmpleado, ...empleadoData })
    } else {
      addEmpleado(empleadoData)
    }
    setIsFormDialogOpen(false)
    setEditingEmpleado(null)
  }

  const empleadosActivos = data.empleados.filter((e) => e.estado).length
  const empleadosMatutina = data.empleados.filter((e) => e.tandaLabor === "Matutina").length
  const empleadosVespertina = data.empleados.filter((e) => e.tandaLabor === "Vespertina").length
  const empleadosNocturna = data.empleados.filter((e) => e.tandaLabor === "Nocturna").length

  const getTandaColor = (tanda: string) => {
    switch (tanda) {
      case "Matutina":
        return "bg-yellow-100 text-yellow-800"
      case "Vespertina":
        return "bg-blue-100 text-blue-800"
      case "Nocturna":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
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
                <h1 className="text-3xl font-bold text-foreground">Gestión de Empleados</h1>
                <p className="text-muted-foreground">Administra la información del personal del sistema</p>
              </div>

              <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Empleado
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl dialog-content-wrapper">
                  <DialogHeader>
                    <DialogTitle>{editingEmpleado ? "Editar" : "Agregar"} Empleado</DialogTitle>
                  </DialogHeader>
                  <EmpleadoForm
                    empleado={editingEmpleado}
                    onSubmit={handleFormSubmit}
                    onCancel={() => setIsFormDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Empleados</p>
                      <p className="text-2xl font-bold">{data.empleados.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">Activos</p>
                      <p className="text-2xl font-bold">{empleadosActivos}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Matutina</p>
                      <p className="text-2xl font-bold">{empleadosMatutina}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Vespertina/Nocturna</p>
                      <p className="text-2xl font-bold">{empleadosVespertina + empleadosNocturna}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Lista de Empleados</CardTitle>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nombre, cédula..."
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
                      <TableHead>Nombre</TableHead>
                      <TableHead>Cédula</TableHead>
                      <TableHead>Tanda Laboral</TableHead>
                      <TableHead>Comisión</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmpleados.map((empleado) => (
                      <TableRow key={empleado.id}>
                        <TableCell className="font-medium">{empleado.nombre}</TableCell>
                        <TableCell>{empleado.cedula}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getTandaColor(empleado.tandaLabor)}`}
                          >
                            {empleado.tandaLabor}
                          </span>
                        </TableCell>
                        <TableCell>{empleado.porcientoComision}%</TableCell>
                        <TableCell>
                          <Badge variant={empleado.estado ? "default" : "secondary"}>
                            {empleado.estado ? "Activo" : "Inactivo"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => handleViewDetails(empleado)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(empleado)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => deleteEmpleado(empleado.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {filteredEmpleados.length === 0 && (
                  <div className="text-center py-8">
                    <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No se encontraron empleados</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Dialog para detalles del empleado */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Detalles del Empleado</DialogTitle>
          </DialogHeader>
          {selectedEmpleado && <EmpleadoDetails empleado={selectedEmpleado} />}
        </DialogContent>
      </Dialog>
      </div>
    </AuthGuard>
  )
}
