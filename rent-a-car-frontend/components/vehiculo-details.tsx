"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Car } from "lucide-react"
import type { Vehiculo } from "@/lib/types"

interface VehiculoDetailsProps {
  vehiculo: Vehiculo
}

export function VehiculoDetails({ vehiculo }: VehiculoDetailsProps) {
  const { data } = useRentcarData()

  const marca = data.marcas.find((m) => m.id === vehiculo.marcaId)
  const modelo = data.modelos.find((m) => m.id === vehiculo.modeloId)
  const tipoVehiculo = data.tiposVehiculos.find((t) => t.id === vehiculo.tipoVehiculoId)
  const tipoCombustible = data.tiposCombustible.find((t) => t.id === vehiculo.tipoCombustibleId)

  const rentaActiva = data.rentas.find((r) => r.vehiculoId === vehiculo.id && r.estado === "ACTIVA")
  const clienteActual = rentaActiva ? data.clientes.find((c) => c.id === rentaActiva.clienteId) : null

  const historialRentas = data.rentas
    .filter((r) => r.vehiculoId === vehiculo.id)
    .sort((a, b) => new Date(b.fechaRenta).getTime() - new Date(a.fechaRenta).getTime())
    .slice(0, 5)

  const getEstadoVehiculo = () => {
    if (!vehiculo.estado) return { text: "Inactivo", variant: "secondary" as const }
    if (rentaActiva) return { text: "En Renta", variant: "destructive" as const }
    return { text: "Disponible", variant: "default" as const }
  }

  const estado = getEstadoVehiculo()

  return (
    <div className="space-y-6">
      {/* Imagen del vehículo */}
      {vehiculo.imagenUrl && (
        <Card>
          <CardContent className="p-4">
            <img
              src={vehiculo.imagenUrl}
              alt={vehiculo.descripcion}
              className="w-full h-64 object-cover rounded-lg"
            />
          </CardContent>
        </Card>
      )}

      {!vehiculo.imagenUrl && (
        <Card>
          <CardContent className="p-4">
            <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <Car className="h-24 w-24 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Información básica */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información del Vehículo</CardTitle>
            <Badge variant={estado.variant}>{estado.text}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Descripción</p>
              <p className="text-lg font-semibold">{vehiculo.descripcion}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número de Placa</p>
              <p className="text-lg font-semibold">{vehiculo.noPlaca}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Marca y Modelo</p>
              <p className="text-lg">
                {marca?.descripcion} {modelo?.descripcion}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tipo de Vehículo</p>
              <p className="text-lg">{tipoVehiculo?.descripcion}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tipo de Combustible</p>
              <p className="text-lg">{tipoCombustible?.descripcion}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monto por Día</p>
              <p className="text-lg font-semibold text-green-600">${vehiculo.montoPorDia}</p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número de Chasis</p>
              <p className="font-mono">{vehiculo.noChasis}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número de Motor</p>
              <p className="font-mono">{vehiculo.noMotor}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estado actual de renta */}
      {rentaActiva && clienteActual && (
        <Card>
          <CardHeader>
            <CardTitle>Renta Actual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cliente</p>
                <p className="font-semibold">{clienteActual.nombre}</p>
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
      {historialRentas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Historial de Rentas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {historialRentas.map((renta) => {
                const cliente = data.clientes.find((c) => c.id === renta.clienteId)
                return (
                  <div key={renta.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{cliente?.nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(renta.fechaRenta).toLocaleDateString()} - {renta.cantidadDias} días
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${renta.montoPorDia}/día</p>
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
