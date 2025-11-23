"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Search } from "lucide-react"
import { Switch } from "@/components/ui/switch"

interface CatalogItem {
  id: number
  descripcion: string
  estado: boolean
}

interface CatalogManagerProps<T extends CatalogItem> {
  title: string
  items: T[]
  onAdd: (descripcion: string, extraData?: any) => Promise<void>
  onUpdate: (item: T) => Promise<void>
  onDelete: (id: number) => Promise<void>
  extraFields?: (item: T | null, onChange: (field: string, value: any) => void) => React.ReactNode
  getDisplayText?: (item: T) => string
}

export function CatalogManager<T extends CatalogItem>({
  title,
  items,
  onAdd,
  onUpdate,
  onDelete,
  extraFields,
  getDisplayText,
}: CatalogManagerProps<T>) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<T | null>(null)
  const [formData, setFormData] = useState<Partial<T>>({})
  const [searchTerm, setSearchTerm] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filteredItems = items.filter((item) => item.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (editingItem) {
        await onUpdate({ ...editingItem, ...formData } as T)
      } else {
        if (formData.descripcion) {
          // Pasar todos los datos extra (como marcaId) al onAdd
          const { descripcion, ...extraData } = formData
          await onAdd(descripcion, extraData)
        }
      }

      setIsDialogOpen(false)
      setEditingItem(null)
      setFormData({})
    } catch (error) {
      console.error('Error submitting form:', error)
      // Mantener el dialog abierto en caso de error
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (item: T) => {
    setEditingItem(item)
    setFormData(item)
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setEditingItem(null)
    setFormData({ descripcion: "", estado: true } as Partial<T>)
    setIsDialogOpen(true)
  }

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleEstado = (item: T) => {
    onUpdate({ ...item, estado: !item.estado })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">Gestiona los {title.toLowerCase()} del sistema</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar {title.slice(0, -1)}
            </Button>
          </DialogTrigger>
          <DialogContent className="dialog-content-wrapper">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? "Editar" : "Agregar"} {title.slice(0, -1)}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="descripcion">Descripción</Label>
                <Input
                  id="descripcion"
                  value={formData.descripcion || ""}
                  onChange={(e) => handleFieldChange("descripcion", e.target.value)}
                  placeholder="Ingrese la descripción"
                  required
                />
              </div>

              {extraFields && extraFields(editingItem, handleFieldChange)}

              <div className="flex items-center space-x-2">
                <Switch
                  id="estado"
                  checked={formData.estado ?? true}
                  onCheckedChange={(checked) => handleFieldChange("estado", checked)}
                />
                <Label htmlFor="estado">Activo</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Guardando..." : editingItem ? "Actualizar" : "Agregar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de {title}</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={`Buscar ${title.toLowerCase()}...`}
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
                <TableHead>Descripción</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {getDisplayText ? getDisplayText(item) : item.descripcion}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.estado ? "default" : "secondary"}>{item.estado ? "Activo" : "Inactivo"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => toggleEstado(item)}>
                        <Switch checked={item.estado} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={async () => {
                          if (confirm(`¿Estás seguro de que quieres eliminar "${item.descripcion}"?`)) {
                            try {
                              await onDelete(item.id)
                            } catch (error: any) {
                              console.error('Error deleting item:', error)
                              alert('Error al eliminar: ' + (error?.message || 'Error desconocido'))
                            }
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredItems.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No se encontraron {title.toLowerCase()}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
