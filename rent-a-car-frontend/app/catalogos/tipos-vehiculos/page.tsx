"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { CatalogManager } from "@/components/catalog-manager"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { AuthGuard } from "@/components/auth-guard"

export default function TiposVehiculosPage() {
  const { data, addTipoVehiculo, updateTipoVehiculo, deleteTipoVehiculo } = useRentcarData()

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background">
        <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <CatalogManager
            title="Tipos de Vehículos"
            items={data.tiposVehiculos}
            onAdd={addTipoVehiculo}
            onUpdate={updateTipoVehiculo}
            onDelete={deleteTipoVehiculo}
          />
        </main>
      </div>
      </div>
    </AuthGuard>
  )
}
