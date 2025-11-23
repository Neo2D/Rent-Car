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
import { Plus, Edit, Trash2, Search, Users, Eye, CreditCard } from "lucide-react"
import { ClienteForm } from "@/components/cliente-form"
import { ClienteDetails } from "@/components/cliente-details"
import type { Cliente } from "@/lib/types"

export default function ClientesPage() {
  const { data, addCliente, updateCliente, deleteCliente } = useRentcarData()
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredClientes = data.clientes.filter((cliente) => {
    const searchText = `${cliente.nombre} ${cliente.cedula} ${cliente.noTarjetaCR}`.toLowerCase()
    return searchText.includes(searchTerm.toLowerCase())
  })

  const handleAdd = () => {
    setEditingCliente(null)
    setIsFormDialogOpen(true)
  }

  const handleEdit = (cliente: Cliente) => {
    setEditingCliente(cliente)
    setIsFormDialogOpen(true)
  }

  const handleViewDetails = (cliente: Cliente) => {
    setSelectedCliente(cliente)
    setIsDetailsDialogOpen(true)
  }

  const handleFormSubmit = async (clienteData: Omit<Cliente, "id">) => {
    try {
      if (editingCliente) {
        await updateCliente({ ...editingCliente, ...clienteData })
      } else {
        await addCliente(clienteData)
      }
      setIsFormDialogOpen(false)
      setEditingCliente(null)
    } catch (error: any) {
      console.error('Error submitting cliente:', error)
      alert('Error: ' + (error?.message || 'Error desconocido al guardar cliente'))
    }
  }

  const clientesActivos = data.clientes.filter((c) => c.estado).length
  const clientesFisicos = data.clientes.filter((c) => c.tipoPersona === "F" || c.tipoPersona === "FISICA").length
  const clientesJuridicos = data.clientes.filter((c) => c.tipoPersona === "J" || c.tipoPersona === "JURIDICA").length
  const rentasActivas = data.rentas.filter((r) => r.estado === 'ACTIVA').length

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
                <h1 className="text-3xl font-bold text-foreground">Gestión de Clientes</h1>
                <p className="text-muted-foreground">Administra la información de los clientes del sistema</p>
              </div>

              <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={handleAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Cliente
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl dialog-content-wrapper">
                  <DialogHeader>
                    <DialogTitle>{editingCliente ? "Editar" : "Agregar"} Cliente</DialogTitle>
                  </DialogHeader>
                  <ClienteForm
                    cliente={editingCliente}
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
                    <Users className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Clientes</p>
                      <p className="text-2xl font-bold">{data.clientes.length}</p>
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
                      <p className="text-2xl font-bold">{clientesActivos}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-muted-foreground">Personas Físicas</p>
                      <p className="text-2xl font-bold">{clientesFisicos}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Con Rentas Activas</p>
                      <p className="text-2xl font-bold">{rentasActivas}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Lista de Clientes</CardTitle>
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
                      <TableHead>Tipo Persona</TableHead>
                      <TableHead>Límite Crédito</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClientes.map((cliente) => (
                      <TableRow key={cliente.id}>
                        <TableCell className="font-medium">{cliente.nombre}</TableCell>
                        <TableCell>{cliente.cedula}</TableCell>
                        <TableCell>
                          <Badge variant={(cliente.tipoPersona === "F" || cliente.tipoPersona === "FISICA") ? "default" : "secondary"}>
                            {(cliente.tipoPersona === "F" || cliente.tipoPersona === "FISICA") ? "Física" : "Jurídica"}
                          </Badge>
                        </TableCell>
                        <TableCell>${(cliente.limiteCrediticio || cliente.limiteCredito || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={cliente.estado ? "default" : "secondary"}>
                            {cliente.estado ? "Activo" : "Inactivo"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => handleViewDetails(cliente)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(cliente)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => deleteCliente(cliente.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {filteredClientes.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No se encontraron clientes</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Dialog para detalles del cliente */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl dialog-content-wrapper">
          <DialogHeader>
            <DialogTitle>Detalles del Cliente</DialogTitle>
          </DialogHeader>
          {selectedCliente && <ClienteDetails cliente={selectedCliente} />}
        </DialogContent>
      </Dialog>
      </div>
    </AuthGuard>
  )
}
