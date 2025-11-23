"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Cliente } from "@/lib/types"

interface ClienteDetailsProps {
  cliente: Cliente
}

export function ClienteDetails({ cliente }: ClienteDetailsProps) {
  const { data } = useRentcarData()

  const rentasCliente = data.rentas
    .filter((r) => r.clienteId === cliente.id)
    .sort((a, b) => new Date(b.fechaRenta).getTime() - new Date(a.fechaRenta).getTime())

  const rentaActiva = rentasCliente.find((r) => r.estado === "ACTIVA")
  const totalRentas = rentasCliente.length
  const montoTotalGastado = rentasCliente
    .filter((r) => r.estado === "DEVUELTO")
    .reduce((total, r) => total + r.montoPorDia * r.cantidadDias, 0)

  return (
    <div className="space-y-6">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información del Cliente</CardTitle>
            <Badge variant={cliente.estado ? "default" : "secondary"}>{cliente.estado ? "Activo" : "Inactivo"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nombre Completo</p>
              <p className="text-lg font-semibold">{cliente.nombre}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cédula</p>
              <p className="text-lg font-mono">{cliente.cedula}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tipo de Persona</p>
              <Badge variant={(cliente.tipoPersona === "F" || cliente.tipoPersona === "FISICA") ? "default" : "secondary"}>
                {(cliente.tipoPersona === "F" || cliente.tipoPersona === "FISICA") ? "Persona Física" : "Persona Jurídica"}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Límite de Crédito</p>
              <p className="text-lg font-semibold">${(cliente.limiteCrediticio || cliente.limiteCredito || 0).toLocaleString()}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm font-medium text-muted-foreground">Número de Tarjeta de Crédito</p>
            <p className="font-mono">{cliente.noTarjetaCR}</p>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas de rentas */}
      <Card>
        <CardHeader>
          <CardTitle>Estadísticas de Rentas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{totalRentas}</p>
              <p className="text-sm text-muted-foreground">Total de Rentas</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-green-600">${montoTotalGastado.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Gastado</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{rentaActiva ? "1" : "0"}</p>
              <p className="text-sm text-muted-foreground">Rentas Activas</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Renta activa */}
      {rentaActiva && (
        <Card>
          <CardHeader>
            <CardTitle>Renta Actual</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Vehículo</p>
                <p className="font-semibold">
                  {data.vehiculos.find((v) => v.id === rentaActiva.vehiculoId)?.descripcion}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fecha de Renta</p>
                <p>{new Date(rentaActiva.fechaRenta).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Monto por Día</p>
                <p className="font-semibold">${rentaActiva.montoPorDia}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Días de Renta</p>
                <p>{rentaActiva.cantidadDias} días</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Historial de rentas */}
      {rentasCliente.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historial de Rentas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rentasCliente.slice(0, 5).map((renta) => {
                const vehiculo = data.vehiculos.find((v) => v.id === renta.vehiculoId)
                return (
                  <div key={renta.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{vehiculo?.descripcion}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(renta.fechaRenta).toLocaleDateString()} - {renta.cantidadDias} días
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${renta.montoPorDia * renta.cantidadDias}</p>
                      <Badge variant={renta.estado === "ACTIVA" ? "default" : "secondary"}>{renta.estado}</Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
