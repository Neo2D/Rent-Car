"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { CatalogManager } from "@/components/catalog-manager"
import { AuthGuard } from "@/components/auth-guard"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"

export default function CombustiblesPage() {
  const { data, addTipoCombustible, updateTipoCombustible, deleteTipoCombustible } = useRentcarData()

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-y-auto p-6">
            <CatalogManager
              title="Tipos de Combustible"
              items={data.tiposCombustible}
              onAdd={addTipoCombustible}
              onUpdate={updateTipoCombustible}
              onDelete={deleteTipoCombustible}
            />
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
