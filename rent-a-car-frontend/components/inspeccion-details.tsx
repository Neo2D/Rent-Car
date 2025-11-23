"use client"

import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, XCircle, AlertTriangle, Fuel, Wrench, Shield } from "lucide-react"
import type { Inspeccion } from "@/lib/types"

interface InspeccionDetailsProps {
  inspeccion: Inspeccion
}

export function InspeccionDetails({ inspeccion }: InspeccionDetailsProps) {
  const { data } = useRentcarData()

  const cliente = data.clientes.find((c) => c.id === inspeccion.clienteId)
  const vehiculo = data.vehiculos.find((v) => v.id === inspeccion.vehiculoId)
  const empleado = data.empleados.find((e) => e.id === inspeccion.empleadoId)

  const getStatusIcon = (status: boolean, isNegative = false) => {
    if (isNegative) {
      return status ? <XCircle className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />
    }
    return status ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />
  }

  const getStatusText = (status: boolean, isNegative = false) => {
    if (isNegative) {
      return status ? "Sí" : "No"
    }
    return status ? "Bueno" : "Malo"
  }

  const getGomaStatusIcon = (status: string) => {
    const isBueno = status === "EXCELENTE" || status === "BUENO"
    return isBueno ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />
  }

  const getGomaStatusText = (status: string) => {
    return status || "No especificado"
  }

  const getCombustibleIcon = () => {
    switch (inspeccion.cantidadCombustible) {
      case "Lleno":
        return "🟢"
      case "3/4":
        return "🟡"
      case "1/2":
        return "🟠"
      case "1/4":
        return "🔴"
      default:
        return "⚪"
    }
  }

  const tieneProblemas =
    inspeccion.tieneRalladuras ||
    inspeccion.tieneRoturasCristal ||
    !inspeccion.tieneGomaRepuesto ||
    !inspeccion.tieneGato ||
    !inspeccion.estadoGomaDelanteraIzq ||
    !inspeccion.estadoGomaDelanteraDer ||
    !inspeccion.estadoGomaTraseraIzq ||
    !inspeccion.estadoGomaTraseraDer

  return (
    <div className="space-y-6">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información de la Inspección</CardTitle>
            <div className="flex items-center gap-2">
              {tieneProblemas && <AlertTriangle className="h-5 w-5 text-red-500" />}
              <Badge variant={inspeccion.estado ? "default" : "secondary"}>
                {inspeccion.estado ? "Activa" : "Inactiva"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Fecha de Inspección</p>
              <p className="text-lg font-semibold">{new Date(inspeccion.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cliente</p>
              <p className="text-lg">{cliente?.nombre}</p>
              <p className="text-sm text-muted-foreground">{cliente?.cedula}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Vehículo</p>
              <p className="text-lg">{vehiculo?.descripcion}</p>
              <p className="text-sm text-muted-foreground">Placa: {vehiculo?.noPlaca}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Empleado Inspector</p>
              <p className="text-lg">{empleado?.nombre}</p>
              <p className="text-sm text-muted-foreground">Tanda: {empleado?.tandaLabor}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estado del vehículo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Estado del Vehículo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Ralladuras</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(inspeccion.tieneRalladuras, true)}
                  <span className={inspeccion.tieneRalladuras ? "text-red-600" : "text-green-600"}>
                    {getStatusText(inspeccion.tieneRalladuras, true)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Roturas en Cristal</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(inspeccion.tieneRoturasCristal, true)}
                  <span className={inspeccion.tieneRoturasCristal ? "text-red-600" : "text-green-600"}>
                    {getStatusText(inspeccion.tieneRoturasCristal, true)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Goma de Respuesta</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(inspeccion.tieneGomaRepuesto)}
                  <span className={inspeccion.tieneGomaRepuesto ? "text-green-600" : "text-red-600"}>
                    {getStatusText(inspeccion.tieneGomaRepuesto, true)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Gato</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(inspeccion.tieneGato)}
                  <span className={inspeccion.tieneGato ? "text-green-600" : "text-red-600"}>
                    {getStatusText(inspeccion.tieneGato, true)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="flex items-center justify-center p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              <Fuel className="h-5 w-5" />
              <span className="font-medium">Combustible:</span>
              <span className="text-lg">{getCombustibleIcon()}</span>
              <span className="font-semibold">{inspeccion.cantidadCombustible}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estado de las gomas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Estado de las Gomas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-center">Gomas Delanteras</h4>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Izquierda</span>
                <div className="flex items-center gap-2">
                  {getGomaStatusIcon(inspeccion.estadoGomaDelanteraIzq)}
                  <span className={(inspeccion.estadoGomaDelanteraIzq === "EXCELENTE" || inspeccion.estadoGomaDelanteraIzq === "BUENO") ? "text-green-600" : "text-red-600"}>
                    {getGomaStatusText(inspeccion.estadoGomaDelanteraIzq)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Derecha</span>
                <div className="flex items-center gap-2">
                  {getGomaStatusIcon(inspeccion.estadoGomaDelanteraDer)}
                  <span className={(inspeccion.estadoGomaDelanteraDer === "EXCELENTE" || inspeccion.estadoGomaDelanteraDer === "BUENO") ? "text-green-600" : "text-red-600"}>
                    {getGomaStatusText(inspeccion.estadoGomaDelanteraDer)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-center">Gomas Traseras</h4>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Izquierda</span>
                <div className="flex items-center gap-2">
                  {getGomaStatusIcon(inspeccion.estadoGomaTraseraIzq)}
                  <span className={(inspeccion.estadoGomaTraseraIzq === "EXCELENTE" || inspeccion.estadoGomaTraseraIzq === "BUENO") ? "text-green-600" : "text-red-600"}>
                    {getGomaStatusText(inspeccion.estadoGomaTraseraIzq)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>Derecha</span>
                <div className="flex items-center gap-2">
                  {getGomaStatusIcon(inspeccion.estadoGomaTraseraDer)}
                  <span className={(inspeccion.estadoGomaTraseraDer === "EXCELENTE" || inspeccion.estadoGomaTraseraDer === "BUENO") ? "text-green-600" : "text-red-600"}>
                    {getGomaStatusText(inspeccion.estadoGomaTraseraDer)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen de problemas */}
      {tieneProblemas && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Problemas Detectados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {inspeccion.tieneRalladuras && <p className="text-red-600">• El vehículo presenta ralladuras</p>}
              {inspeccion.tieneRoturasCristal && (
                <p className="text-red-600">• El vehículo tiene roturas en el cristal</p>
              )}
              {!inspeccion.tieneGomaRepuesto && <p className="text-red-600">• Falta la goma de respuesta</p>}
              {!inspeccion.tieneGato && <p className="text-red-600">• Falta el gato</p>}
              {!inspeccion.estadoGomaDelanteraIzq && (
                <p className="text-red-600">• Goma delantera izquierda en mal estado</p>
              )}
              {!inspeccion.estadoGomaDelanteraDer && (
                <p className="text-red-600">• Goma delantera derecha en mal estado</p>
              )}
              {!inspeccion.estadoGomaTraseraIzq && (
                <p className="text-red-600">• Goma trasera izquierda en mal estado</p>
              )}
              {!inspeccion.estadoGomaTraseraDer && <p className="text-red-600">• Goma trasera derecha en mal estado</p>}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
