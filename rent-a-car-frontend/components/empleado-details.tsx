"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Empleado } from "@/lib/types"

interface EmpleadoDetailsProps {
  empleado: Empleado
}

export function EmpleadoDetails({ empleado }: EmpleadoDetailsProps) {
  const { data } = useRentcarData()

  const rentasAtendidas = data.rentas.filter((r) => r.empleadoId === empleado.id)
  const inspeccionesRealizadas = data.inspecciones.filter((i) => i.empleadoId === empleado.id)

  const totalComisiones = rentasAtendidas
    .filter((r) => r.estado === "DEVUELTO")
    .reduce((total, r) => {
      const montoTotal = r.montoPorDia * r.cantidadDias
      return total + (montoTotal * empleado.porcientoComision) / 100
    }, 0)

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

  const calcularAntiguedad = () => {
    const fechaIngreso = new Date(empleado.fechaIngreso)
    const hoy = new Date()
    const diferencia = hoy.getTime() - fechaIngreso.getTime()
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24))
    const años = Math.floor(dias / 365)
    const meses = Math.floor((dias % 365) / 30)

    if (años > 0) {
      return `${años} año${años > 1 ? "s" : ""} y ${meses} mes${meses > 1 ? "es" : ""}`
    }
    return `${meses} mes${meses > 1 ? "es" : ""}`
  }

  return (
    <div className="space-y-6">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información del Empleado</CardTitle>
            <Badge variant={empleado.estado ? "default" : "secondary"}>{empleado.estado ? "Activo" : "Inactivo"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nombre Completo</p>
              <p className="text-lg font-semibold">{empleado.nombre}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cédula</p>
              <p className="text-lg font-mono">{empleado.cedula}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tanda Laboral</p>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTandaColor(empleado.tandaLabor)}`}>
                {empleado.tandaLabor}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Porcentaje de Comisión</p>
              <p className="text-lg font-semibold">{empleado.porcientoComision}%</p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Fecha de Ingreso</p>
              <p className="text-lg">{new Date(empleado.fechaIngreso).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Antigüedad</p>
              <p className="text-lg">{calcularAntiguedad()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas de desempeño */}
      <Card>
        <CardHeader>
          <CardTitle>Estadísticas de Desempeño</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-primary">{rentasAtendidas.length}</p>
              <p className="text-sm text-muted-foreground">Rentas Atendidas</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{inspeccionesRealizadas.length}</p>
              <p className="text-sm text-muted-foreground">Inspecciones</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-green-600">${totalComisiones.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Total Comisiones</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold text-orange-600">
                {rentasAtendidas.filter((r) => r.estado === "ACTIVA").length}
              </p>
              <p className="text-sm text-muted-foreground">Rentas Activas</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rentas recientes */}
      {rentasAtendidas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rentas Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rentasAtendidas
                .sort((a, b) => new Date(b.fechaRenta).getTime() - new Date(a.fechaRenta).getTime())
                .slice(0, 5)
                .map((renta) => {
                  const cliente = data.clientes.find((c) => c.id === renta.clienteId)
                  const vehiculo = data.vehiculos.find((v) => v.id === renta.vehiculoId)
                  const comision = (renta.montoPorDia * renta.cantidadDias * empleado.porcientoComision) / 100

                  return (
                    <div key={renta.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">{cliente?.nombre}</p>
                        <p className="text-sm text-muted-foreground">
                          {vehiculo?.descripcion} - {new Date(renta.fechaRenta).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${comision.toFixed(2)} comisión</p>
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
