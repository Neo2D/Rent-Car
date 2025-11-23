"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Calendar, DollarSign, Clock, User, Car, FileText } from "lucide-react"
import type { Renta } from "@/lib/types"

interface RentaDetailsProps {
  renta: Renta
}

export function RentaDetails({ renta }: RentaDetailsProps) {
  const { data } = useRentcarData()

  const cliente = data.clientes.find((c) => c.id === renta.clienteId)
  const vehiculo = data.vehiculos.find((v) => v.id === renta.vehiculoId)
  const empleado = data.empleados.find((e) => e.id === renta.empleadoId)

  const fechaRenta = new Date(renta.fechaRenta)
  const fechaDevolucion = renta.fechaDevolucion ? new Date(renta.fechaDevolucion) : null

  const diasTranscurridos =
    renta.estado === "ACTIVA"
      ? Math.ceil((new Date().getTime() - fechaRenta.getTime()) / (1000 * 60 * 60 * 24))
      : renta.cantidadDias

  const montoBase = renta.montoPorDia * diasTranscurridos
  const montoCargoTardanza = renta.montoCargoTardanza || 0
  const montoTotal = montoBase + montoCargoTardanza

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "ACTIVA":
        return <Badge variant="default">Activa</Badge>
      case "DEVUELTO":
        return <Badge variant="secondary">Devuelto</Badge>
      case "CANCELADA":
        return <Badge variant="destructive">Cancelada</Badge>
      default:
        return <Badge variant="outline">{estado}</Badge>
    }
  }

  // Calcular comisión del empleado
  const comisionEmpleado = empleado ? (montoTotal * empleado.porcientoComision) / 100 : 0

  return (
    <div className="space-y-6">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información de la Renta</CardTitle>
            {getEstadoBadge(renta.estado)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cliente</p>
                <p className="font-semibold">{cliente?.nombre}</p>
                <p className="text-sm text-muted-foreground">{cliente?.cedula}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Car className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Vehículo</p>
                <p className="font-semibold">{vehiculo?.descripcion}</p>
                <p className="text-sm text-muted-foreground">Placa: {vehiculo?.noPlaca}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <User className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Empleado</p>
                <p className="font-semibold">{empleado?.nombre}</p>
                <p className="text-sm text-muted-foreground">Tanda: {empleado?.tandaLabor}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fecha de Renta</p>
                <p className="font-semibold">{fechaRenta.toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detalles financieros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Detalles Financieros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Monto por día:</span>
                <span className="font-semibold">${renta.montoPorDia}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  {renta.estado === "ACTIVA" ? "Días transcurridos:" : "Cantidad de días:"}
                </span>
                <span className="font-semibold">{diasTranscurridos} días</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="font-medium">Subtotal:</span>
                <span className="font-semibold">${montoBase.toLocaleString()}</span>
              </div>
              {renta.montoCargoTardanza && renta.montoCargoTardanza > 0 && (
                <>
                  <div className="flex justify-between items-center text-red-600">
                    <span className="text-muted-foreground">Cargo por tardanza:</span>
                    <div className="text-right">
                      <span className="font-semibold">${renta.montoCargoTardanza.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground block">
                        ({renta.diasRetraso || 0} día(s) × ${renta.cargoPorDiaTardanza?.toLocaleString() || '0.00'}/día)
                      </span>
                    </div>
                  </div>
                  <Separator />
                </>
              )}
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium">Total:</span>
                <span className="font-bold text-primary">${montoTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Comisión empleado ({empleado?.porcientoComision}%):</span>
                <span className="font-semibold">${comisionEmpleado.toFixed(2)}</span>
              </div>
              {fechaDevolucion && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Fecha devolución:</span>
                  <span className="font-semibold">{fechaDevolucion.toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comentarios */}
      {renta.comentario && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Comentarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{renta.comentario}</p>
          </CardContent>
        </Card>
      )}

      {/* Estado actual */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Estado Actual
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <p className="font-medium">Estado de la renta:</p>
              <p className="text-sm text-muted-foreground">
                {renta.estado === "ACTIVA" && "La renta está actualmente en curso"}
                {renta.estado === "DEVUELTO" && "El vehículo ha sido devuelto"}
                {renta.estado === "CANCELADA" && "La renta ha sido cancelada"}
              </p>
            </div>
            {getEstadoBadge(renta.estado)}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
