"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Calculator } from "lucide-react"
import type { Renta } from "@/lib/types"
import { getVehiculosDisponibles, getVehiculosDisponiblesEnFechas } from "@/lib/vehicle-utils"

interface RentaFormProps {
  renta?: Renta | null
  onSubmit: (renta: Omit<Renta, "id" | "estado" | "montoTotal" | "inspeccionId" | "createdAt" | "updatedAt" | "cliente" | "vehiculo" | "empleado" | "fechaDevolucion">) => Promise<void>
  onCancel: () => void
}

export function RentaForm({ renta, onSubmit, onCancel }: RentaFormProps) {
  const { data } = useRentcarData()
  
  // Inicializar el estado con los datos de la renta si existe
  const getInitialFormData = () => {
    if (renta) {
      return {
        empleadoId: renta.empleadoId || 0,
        vehiculoId: renta.vehiculoId || 0,
        clienteId: renta.clienteId || 0,
        fechaRenta: renta.fechaRenta ? new Date(renta.fechaRenta).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
        fechaDevolucionPrevista: renta.fechaDevolucionPrevista ? new Date(renta.fechaDevolucionPrevista).toISOString().split("T")[0] : "",
        montoPorDia: renta.montoPorDia || 0,
        cantidadDias: renta.cantidadDias || 1,
        comentario: renta.comentario || "",
        noRenta: renta.noRenta || "",
        estado: renta.estado || "ACTIVA" as "PENDIENTE" | "ACTIVA" | "DEVUELTO" | "CANCELADA",
      }
    }
    return {
      empleadoId: 0,
      vehiculoId: 0,
      clienteId: 0,
      fechaRenta: new Date().toISOString().split("T")[0],
      fechaDevolucionPrevista: "",
      montoPorDia: 0,
      cantidadDias: 1,
      comentario: "",
      noRenta: "",
      estado: "ACTIVA" as "PENDIENTE" | "ACTIVA" | "DEVUELTO" | "CANCELADA",
    }
  }

  const [formData, setFormData] = useState(getInitialFormData)

  useEffect(() => {
    if (renta) {
      console.log('🔍 Cargando datos de renta:', renta);
      console.log('📝 fechaRenta:', renta.fechaRenta, 'fechaDevolucionPrevista:', renta.fechaDevolucionPrevista);
      console.log('📝 cantidadDias:', renta.cantidadDias, 'montoPorDia:', renta.montoPorDia);
      setFormData({
        empleadoId: renta.empleadoId,
        vehiculoId: renta.vehiculoId,
        clienteId: renta.clienteId,
        fechaRenta: new Date(renta.fechaRenta).toISOString().split("T")[0],
        fechaDevolucionPrevista: renta.fechaDevolucionPrevista ? new Date(renta.fechaDevolucionPrevista).toISOString().split("T")[0] : "",
        montoPorDia: renta.montoPorDia,
        cantidadDias: renta.cantidadDias,
        comentario: renta.comentario || "",
        noRenta: renta.noRenta,
        estado: renta.estado,
      })
      console.log('✅ FormData actualizado para renta:', renta.id);
    } else {
      console.log('🆕 Nueva renta - usando valores por defecto');
    }
  }, [renta])

  // Calcular fecha de devolución automáticamente al cargar por primera vez
  useEffect(() => {
    if (!renta && formData.fechaRenta && formData.cantidadDias > 0 && !formData.fechaDevolucionPrevista) {
      const fechaCalculada = calcularFechaDevolucion(formData.fechaRenta, formData.cantidadDias)
      if (fechaCalculada) {
        setFormData(prev => ({ ...prev, fechaDevolucionPrevista: fechaCalculada }))
      }
    }
  }, [formData.fechaRenta, formData.cantidadDias, renta])

  // Función para calcular fecha de devolución prevista automáticamente
  const calcularFechaDevolucion = (fechaRenta: string, cantidadDias: number) => {
    if (fechaRenta && cantidadDias > 0) {
      const fecha = new Date(fechaRenta)
      fecha.setDate(fecha.getDate() + cantidadDias)
      return fecha.toISOString().split("T")[0]
    }
    return ""
  }

  // Función para calcular días entre fechas
  const calcularDiasEntreFechas = (fechaInicio: string, fechaFin: string) => {
    if (fechaInicio && fechaFin) {
      const inicio = new Date(fechaInicio)
      const fin = new Date(fechaFin)
      const diferencia = fin.getTime() - inicio.getTime()
      const dias = Math.ceil(diferencia / (1000 * 3600 * 24))
      return dias > 0 ? dias : 1
    }
    return 1
  }

  const handleChange = (field: string, value: string | number) => {
    if (field.includes('Id') && typeof value === 'string') {
      const newFormData = { ...formData, [field]: parseInt(value) }
      
      // Si es el vehículoId, actualizar también el monto por día
      if (field === 'vehiculoId') {
        const vehiculo = data.vehiculos.find(v => v.id === parseInt(value))
        if (vehiculo) {
          newFormData.montoPorDia = vehiculo.montoPorDia || 0
        }
      }
      
      setFormData(newFormData)
    } else if (field === 'fechaRenta') {
      const newFormData = { ...formData, fechaRenta: value as string }
      // Calcular automáticamente fechaDevolucionPrevista basada en cantidadDias
      newFormData.fechaDevolucionPrevista = calcularFechaDevolucion(value as string, newFormData.cantidadDias)
      setFormData(newFormData)
    } else if (field === 'cantidadDias') {
      const newFormData = { ...formData, cantidadDias: value as number }
      // Calcular automáticamente fechaDevolucionPrevista
      newFormData.fechaDevolucionPrevista = calcularFechaDevolucion(newFormData.fechaRenta, value as number)
      setFormData(newFormData)
    } else if (field === 'fechaDevolucionPrevista') {
      const newFormData = { ...formData, fechaDevolucionPrevista: value as string }
      // Calcular automáticamente cantidadDias basada en las fechas
      newFormData.cantidadDias = calcularDiasEntreFechas(newFormData.fechaRenta, value as string)
      setFormData(newFormData)
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validaciones
    if (!formData.empleadoId || formData.empleadoId === 0) {
      alert("Debe seleccionar un empleado")
      return
    }

    if (!formData.vehiculoId || formData.vehiculoId === 0) {
      alert("Debe seleccionar un vehículo")
      return
    }

    if (!formData.clienteId || formData.clienteId === 0) {
      alert("Debe seleccionar un cliente")
      return
    }

    if (formData.montoPorDia <= 0) {
      alert("El monto por día debe ser mayor a 0")
      return
    }

    if (formData.cantidadDias <= 0) {
      alert("La cantidad de días debe ser mayor a 0")
      return
    }

    if (!formData.fechaDevolucionPrevista) {
      alert("Debe seleccionar la fecha de devolución prevista")
      return
    }

    // Validar que la fecha de devolución sea posterior a la fecha de renta
    if (formData.fechaRenta && formData.fechaDevolucionPrevista) {
      const fechaRenta = new Date(formData.fechaRenta)
      const fechaDevolucion = new Date(formData.fechaDevolucionPrevista)
      
      if (fechaDevolucion <= fechaRenta) {
        alert("La fecha de devolución debe ser posterior a la fecha de renta")
        return
      }
    }

    // Validar que el vehículo esté disponible en las fechas seleccionadas (solo para nuevas rentas)
    if (!renta) {
      const vehiculosDisponibles = getVehiculosDisponiblesEnFechas(
        data.vehiculos,
        data.rentas,
        formData.fechaRenta,
        formData.fechaDevolucionPrevista
      )
      
      const vehiculoDisponible = vehiculosDisponibles.find(v => v.id === formData.vehiculoId)
      if (!vehiculoDisponible) {
        alert("El vehículo seleccionado no está disponible para las fechas indicadas")
        return
      }
    }

    try {
      await onSubmit(formData)
    } catch (error: any) {
      alert('Error: ' + (error?.message || 'Error desconocido al guardar renta'))
    }
  }

  // Usar la nueva función para obtener vehículos disponibles basado en las fechas
  const vehiculosDisponibles = formData.fechaRenta && formData.fechaDevolucionPrevista
    ? getVehiculosDisponiblesEnFechas(
        data.vehiculos,
        data.rentas,
        formData.fechaRenta,
        formData.fechaDevolucionPrevista,
        renta?.id // Excluir la renta actual si estamos editando
      )
    : getVehiculosDisponibles(
        data.vehiculos,
        data.rentas,
        renta?.id // Excluir la renta actual si estamos editando
      )

  const clientesActivos = data.clientes.filter((c) => c.estado)
  const empleadosActivos = data.empleados.filter((e) => e.estado)

  const montoTotal = formData.montoPorDia * formData.cantidadDias

  return (
    <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <CardTitle>Información de la Renta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clienteId">Cliente *</Label>
              <Select value={formData.clienteId > 0 ? formData.clienteId.toString() : ""} onValueChange={(value) => handleChange("clienteId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientesActivos.map((cliente) => (
                    <SelectItem key={cliente.id} value={cliente.id.toString()}>
                      {cliente.nombre} - {cliente.cedula}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="vehiculoId">Vehículo *</Label>
              <Select value={formData.vehiculoId > 0 ? formData.vehiculoId.toString() : ""} onValueChange={(value) => handleChange("vehiculoId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un vehículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehiculosDisponibles.map((vehiculo) => (
                    <SelectItem key={vehiculo.id} value={vehiculo.id.toString()}>
                      {vehiculo.descripcion} - {vehiculo.noPlaca}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {vehiculosDisponibles.length === 0 && (
                <div className="flex items-center gap-2 mt-2 text-sm text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                  No hay vehículos disponibles
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="empleadoId">Empleado *</Label>
              <Select value={formData.empleadoId > 0 ? formData.empleadoId.toString() : ""} onValueChange={(value) => handleChange("empleadoId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un empleado" />
                </SelectTrigger>
                <SelectContent>
                  {empleadosActivos.map((empleado) => (
                    <SelectItem key={empleado.id} value={empleado.id.toString()}>
                      {empleado.nombre} - {empleado.tandaLabor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="fechaRenta">Fecha de Renta *</Label>
              <Input
                id="fechaRenta"
                type="date"
                value={formData.fechaRenta}
                onChange={(e) => handleChange("fechaRenta", e.target.value)}
                max={formData.fechaDevolucionPrevista || undefined}
                required
              />
            </div>

            <div>
              <Label htmlFor="fechaDevolucionPrevista">Fecha de Devolución Prevista *</Label>
              <Input
                id="fechaDevolucionPrevista"
                type="date"
                value={formData.fechaDevolucionPrevista}
                onChange={(e) => handleChange("fechaDevolucionPrevista", e.target.value)}
                min={formData.fechaRenta || undefined}
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detalles financieros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Detalles Financieros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="montoPorDia">Monto por Día ($)</Label>
              <Input
                id="montoPorDia"
                type="number"
                value={formData.montoPorDia}
                readOnly
                disabled
                className="bg-muted cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Este valor se obtiene del vehículo seleccionado
              </p>
            </div>

            <div>
              <Label htmlFor="cantidadDias">Cantidad de Días *</Label>
              <Input
                id="cantidadDias"
                type="number"
                min="1"
                value={formData.cantidadDias}
                onChange={(e) => handleChange("cantidadDias", Number.parseInt(e.target.value) || 1)}
                required
              />
            </div>
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium">Monto Total:</span>
              <span className="text-2xl font-bold text-primary">${montoTotal.toLocaleString()}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              ${formData.montoPorDia} × {formData.cantidadDias} días
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Comentarios y estado */}
      <Card>
        <CardHeader>
          <CardTitle>Información Adicional</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="comentario">Comentarios</Label>
            <Textarea
              id="comentario"
              value={formData.comentario}
              onChange={(e) => handleChange("comentario", e.target.value)}
              placeholder="Comentarios adicionales sobre la renta..."
              rows={3}
            />
          </div>

          {renta && (
            <div>
              <Label htmlFor="estado">Estado de la Renta</Label>
              <Select
                value={formData.estado}
                onValueChange={(value) => handleChange("estado", value as "PENDIENTE" | "ACTIVA" | "DEVUELTO" | "CANCELADA")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                  <SelectItem value="ACTIVA">Activa</SelectItem>
                  <SelectItem value="DEVUELTO">Devuelto</SelectItem>
                  <SelectItem value="CANCELADA">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{renta ? "Actualizar" : "Crear"} Renta</Button>
      </div>
    </form>
  )
}
