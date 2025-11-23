"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertCircle, RefreshCw } from "lucide-react"

interface VehicleSyncNotificationProps {
  vehiculos: any[]
  rentas: any[]
  onSync: () => void
}

export function VehicleSyncNotification({ vehiculos, rentas, onSync }: VehicleSyncNotificationProps) {
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  // Calcular estadísticas
  const vehiculosDisponibles = vehiculos.filter(v => v.estado && !rentas.some(r => r.vehiculoId === v.id && r.estado === "ACTIVA")).length
  const vehiculosEnRenta = rentas.filter(r => r.estado === "ACTIVA").length
  const vehiculosInactivos = vehiculos.filter(v => !v.estado).length

  const handleSync = () => {
    onSync()
    setLastSync(new Date())
    setIsVisible(true)
    
    // Ocultar la notificación después de 3 segundos
    setTimeout(() => {
      setIsVisible(false)
    }, 3000)
  }

  return (
    <div className="space-y-4">
      {/* Botón de sincronización */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleSync}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Sincronizar Disponibilidad
          </Button>
          
          {lastSync && (
            <span className="text-sm text-muted-foreground">
              Última sincronización: {lastSync.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Notificación de éxito */}
      {isVisible && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">
                Disponibilidad de vehículos sincronizada correctamente
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm text-muted-foreground">Disponibles</p>
                <p className="text-lg font-bold">{vehiculosDisponibles}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div>
                <p className="text-sm text-muted-foreground">En Renta</p>
                <p className="text-lg font-bold">{vehiculosEnRenta}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <div>
                <p className="text-sm text-muted-foreground">Inactivos</p>
                <p className="text-lg font-bold">{vehiculosInactivos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advertencia si hay inconsistencias */}
      {vehiculosEnRenta !== vehiculos.filter(v => !v.estado && rentas.some(r => r.vehiculoId === v.id && r.estado === "ACTIVA")).length && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium text-orange-800">
                  Se detectaron inconsistencias en la disponibilidad
                </p>
                <p className="text-sm text-orange-700">
                  Haz clic en "Sincronizar Disponibilidad" para corregir automáticamente
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
