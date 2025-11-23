"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { CatalogManager } from "@/components/catalog-manager"
import { AuthGuard } from "@/components/auth-guard"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Modelo } from "@/lib/types"

export default function ModelosPage() {
  const { data, addModelo, updateModelo, deleteModelo } = useRentcarData()

  const handleAdd = async (descripcion: string, extraData?: any) => {
    if (extraData?.marcaId) {
      await addModelo(descripcion, extraData.marcaId.toString())
    } else {
      console.error('Marca ID is required for creating a model')
    }
  }

  const extraFields = (item: Modelo | null, onChange: (field: string, value: any) => void) => (
    <div>
      <Label htmlFor="marcaId">Marca</Label>
      <Select value={item?.marcaId?.toString() || ""} onValueChange={(value) => onChange("marcaId", parseInt(value))}>
        <SelectTrigger>
          <SelectValue placeholder="Seleccione una marca" />
        </SelectTrigger>
        <SelectContent>
          {data.marcas
            .filter((marca) => marca.estado)
            .map((marca) => (
              <SelectItem key={marca.id} value={marca.id.toString()}>
                {marca.descripcion}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      </div>
  )

  const getDisplayText = (item: Modelo) => {
    const marca = data.marcas.find((m) => m.id === item.marcaId)
    return `${marca?.descripcion || "Sin marca"} - ${item.descripcion}`
  }

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-y-auto p-6">
            <CatalogManager
              title="Modelos"
              items={data.modelos}
              onAdd={handleAdd}
              onUpdate={updateModelo}
              onDelete={deleteModelo}
              extraFields={extraFields}
              getDisplayText={getDisplayText}
            />
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
