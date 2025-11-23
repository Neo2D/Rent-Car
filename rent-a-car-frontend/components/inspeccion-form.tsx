"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Inspeccion } from "@/lib/types"

interface InspeccionFormProps {
  inspeccion?: Inspeccion | null
  onSubmit: (inspeccion: Omit<Inspeccion, "id" | "createdAt" | "updatedAt">) => Promise<void>
  onCancel: () => void
}

export function InspeccionForm({ inspeccion, onSubmit, onCancel }: InspeccionFormProps) {
  const { data } = useRentcarData()
  
  // Inicializar el estado con los datos de la inspección si existe
  const getInitialFormData = () => {
    if (inspeccion) {
      return {
        vehiculoId: inspeccion.vehiculoId || 0,
        clienteId: inspeccion.clienteId || 0,
        empleadoId: inspeccion.empleadoId || 0,
        tieneRalladuras: inspeccion.tieneRalladuras || false,
        cantidadCombustible: inspeccion.cantidadCombustible || "MEDIO" as "UN_CUARTO" | "MEDIO" | "TRES_CUARTOS" | "LLENO",
        tieneGomaRepuesto: inspeccion.tieneGomaRepuesto !== undefined ? inspeccion.tieneGomaRepuesto : true,
        tieneGato: inspeccion.tieneGato !== undefined ? inspeccion.tieneGato : true,
        tieneRoturasCristal: inspeccion.tieneRoturasCristal || false,
        estadoGomaDelanteraIzq: inspeccion.estadoGomaDelanteraIzq || "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaDelanteraDer: inspeccion.estadoGomaDelanteraDer || "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaTraseraIzq: inspeccion.estadoGomaTraseraIzq || "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaTraseraDer: inspeccion.estadoGomaTraseraDer || "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        observaciones: inspeccion.observaciones || "",
        tieneMultasActivas: inspeccion.tieneMultasActivas || false,
        tipoMultas: inspeccion.tipoMultas || "",
        danosVehiculo: inspeccion.danosVehiculo || "",
        estado: inspeccion.estado !== undefined ? inspeccion.estado : true,
      }
    }
    return {
      vehiculoId: 0,
      clienteId: 0,
      empleadoId: 0,
      tieneRalladuras: false,
      cantidadCombustible: "MEDIO" as "UN_CUARTO" | "MEDIO" | "TRES_CUARTOS" | "LLENO",
      tieneGomaRepuesto: true,
      tieneGato: true,
      tieneRoturasCristal: false,
      estadoGomaDelanteraIzq: "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
      estadoGomaDelanteraDer: "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
      estadoGomaTraseraIzq: "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaTraseraDer: "BUENO" as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        observaciones: "",
        tieneMultasActivas: false,
        tipoMultas: "",
        danosVehiculo: "",
        estado: true,
    }
  }

  const [formData, setFormData] = useState(getInitialFormData)

  useEffect(() => {
    if (inspeccion) {
      console.log('🔍 Cargando datos de inspección:', inspeccion);
      console.log('📝 vehiculoId:', inspeccion.vehiculoId, 'tipo:', typeof inspeccion.vehiculoId);
      console.log('📝 clienteId:', inspeccion.clienteId, 'tipo:', typeof inspeccion.clienteId);
      console.log('📝 empleadoId:', inspeccion.empleadoId, 'tipo:', typeof inspeccion.empleadoId);
      setFormData({
        vehiculoId: inspeccion.vehiculoId,
        clienteId: inspeccion.clienteId,
        empleadoId: inspeccion.empleadoId,
        tieneRalladuras: inspeccion.tieneRalladuras,
        cantidadCombustible: inspeccion.cantidadCombustible as "UN_CUARTO" | "MEDIO" | "TRES_CUARTOS" | "LLENO",
        tieneGomaRepuesto: inspeccion.tieneGomaRepuesto,
        tieneGato: inspeccion.tieneGato,
        tieneRoturasCristal: inspeccion.tieneRoturasCristal,
        estadoGomaDelanteraIzq: inspeccion.estadoGomaDelanteraIzq as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaDelanteraDer: inspeccion.estadoGomaDelanteraDer as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaTraseraIzq: inspeccion.estadoGomaTraseraIzq as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        estadoGomaTraseraDer: inspeccion.estadoGomaTraseraDer as "EXCELENTE" | "BUENO" | "REGULAR" | "MALO",
        observaciones: inspeccion.observaciones || "",
        estado: inspeccion.estado,
      })
      console.log('✅ FormData actualizado:', {
        vehiculoId: inspeccion.vehiculoId,
        clienteId: inspeccion.clienteId,
        empleadoId: inspeccion.empleadoId
      });
    } else {
      console.log('🆕 Nueva inspección - resetear formulario');
      // Resetear formulario a valores por defecto cuando no hay inspección (nuevo)
      setFormData({
        vehiculoId: 0,
        clienteId: 0,
        empleadoId: 0,
        tieneRalladuras: false,
        cantidadCombustible: "MEDIO",
        tieneGomaRepuesto: true,
        tieneGato: true,
        tieneRoturasCristal: false,
        estadoGomaDelanteraIzq: "BUENO",
        estadoGomaDelanteraDer: "BUENO",
        estadoGomaTraseraIzq: "BUENO",
        estadoGomaTraseraDer: "BUENO",
        observaciones: "",
        tieneMultasActivas: false,
        tipoMultas: "",
        danosVehiculo: "",
        estado: true,
      })
    }
  }, [inspeccion])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validaciones
    if (!formData.vehiculoId || formData.vehiculoId === 0) {
      alert("Debe seleccionar un vehículo")
      return
    }

    if (!formData.clienteId || formData.clienteId === 0) {
      alert("Debe seleccionar un cliente")
      return
    }

    if (!formData.empleadoId || formData.empleadoId === 0) {
      alert("Debe seleccionar un empleado inspector")
      return
    }

    try {
      await onSubmit(formData)
    } catch (error: any) {
      alert('Error: ' + (error?.message || 'Error desconocido al guardar inspección'))
    }
  }

  const handleChange = (field: string, value: string | boolean | number) => {
    if (field.includes('Id') && typeof value === 'string') {
      setFormData((prev) => ({ ...prev, [field]: parseInt(value) }))
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
  }

  // Filtrar vehículos, clientes y empleados activos, 
  // pero incluir también los que están seleccionados en la inspección que se está editando
  const vehiculosDisponibles = data.vehiculos.filter((v) => 
    v.estado || (inspeccion && v.id === inspeccion.vehiculoId)
  )
  const clientesActivos = data.clientes.filter((c) => 
    c.estado || (inspeccion && c.id === inspeccion.clienteId)
  )
  const empleadosActivos = data.empleados.filter((e) => 
    e.estado || (inspeccion && e.id === inspeccion.empleadoId)
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
      {/* Información básica */}
      <Card>
        <CardHeader>
          <CardTitle>Información Básica</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="vehiculoId">Vehículo *</Label>
              <Select 
                value={formData.vehiculoId > 0 ? formData.vehiculoId.toString() : ""} 
                onValueChange={(value) => {
                  console.log('🚗 Cambio de vehículo:', value);
                  handleChange("vehiculoId", value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione un vehículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehiculosDisponibles.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground">No hay vehículos disponibles</div>
                  )}
                  {vehiculosDisponibles.map((vehiculo) => {
                    const isSelected = vehiculo.id === formData.vehiculoId;
                    if (isSelected) {
                      console.log('🎯 Vehículo seleccionado en lista:', vehiculo.id, vehiculo.descripcion);
                    }
                    return (
                      <SelectItem key={vehiculo.id} value={vehiculo.id.toString()}>
                        {vehiculo.descripcion} - {vehiculo.noPlaca}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <div className="text-xs text-muted-foreground mt-1">
                Valor actual: {formData.vehiculoId > 0 ? formData.vehiculoId : 'No seleccionado'}
              </div>
            </div>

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
              <Label htmlFor="empleadoId">Empleado Inspector *</Label>
              <Select
                value={formData.empleadoId > 0 ? formData.empleadoId.toString() : ""}
                onValueChange={(value) => handleChange("empleadoId", value)}
              >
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

          </div>
        </CardContent>
      </Card>

      {/* Estado del vehículo */}
      <Card>
        <CardHeader>
          <CardTitle>Estado del Vehículo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="tieneRalladuras">Tiene Ralladuras</Label>
                <Switch
                  id="tieneRalladuras"
                  checked={formData.tieneRalladuras}
                  onCheckedChange={(checked) => handleChange("tieneRalladuras", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="tieneRoturasCristal">Tiene Roturas en Cristal</Label>
                <Switch
                  id="tieneRoturasCristal"
                  checked={formData.tieneRoturasCristal}
                  onCheckedChange={(checked) => handleChange("tieneRoturasCristal", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="tieneGomaRepuesto">Tiene Goma de Respuesta</Label>
                <Switch
                  id="tieneGomaRepuesto"
                  checked={formData.tieneGomaRepuesto}
                  onCheckedChange={(checked) => handleChange("tieneGomaRepuesto", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="tieneGato">Tiene Gato</Label>
                <Switch
                  id="tieneGato"
                  checked={formData.tieneGato}
                  onCheckedChange={(checked) => handleChange("tieneGato", checked)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="cantidadCombustible">Cantidad de Combustible</Label>
              <Select
                value={formData.cantidadCombustible}
                onValueChange={(value) => handleChange("cantidadCombustible", value as "UN_CUARTO" | "MEDIO" | "TRES_CUARTOS" | "LLENO")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione la cantidad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UN_CUARTO">1/4 (25%)</SelectItem>
                  <SelectItem value="MEDIO">1/2 (50%)</SelectItem>
                  <SelectItem value="TRES_CUARTOS">3/4 (75%)</SelectItem>
                  <SelectItem value="LLENO">Lleno (100%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estado de las gomas */}
      <Card>
        <CardHeader>
          <CardTitle>Estado de las Gomas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-center">Gomas Delanteras</h4>
              <div>
                <Label htmlFor="estadoGomaDelanteraIzq">Goma Delantera Izquierda *</Label>
                <Select value={formData.estadoGomaDelanteraIzq} onValueChange={(value) => handleChange("estadoGomaDelanteraIzq", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXCELENTE">Excelente</SelectItem>
                    <SelectItem value="BUENO">Bueno</SelectItem>
                    <SelectItem value="REGULAR">Regular</SelectItem>
                    <SelectItem value="MALO">Malo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="estadoGomaDelanteraDer">Goma Delantera Derecha *</Label>
                <Select value={formData.estadoGomaDelanteraDer} onValueChange={(value) => handleChange("estadoGomaDelanteraDer", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXCELENTE">Excelente</SelectItem>
                    <SelectItem value="BUENO">Bueno</SelectItem>
                    <SelectItem value="REGULAR">Regular</SelectItem>
                    <SelectItem value="MALO">Malo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-center">Gomas Traseras</h4>
              <div>
                <Label htmlFor="estadoGomaTraseraIzq">Goma Trasera Izquierda *</Label>
                <Select value={formData.estadoGomaTraseraIzq} onValueChange={(value) => handleChange("estadoGomaTraseraIzq", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXCELENTE">Excelente</SelectItem>
                    <SelectItem value="BUENO">Bueno</SelectItem>
                    <SelectItem value="REGULAR">Regular</SelectItem>
                    <SelectItem value="MALO">Malo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="estadoGomaTraseraDer">Goma Trasera Derecha *</Label>
                <Select value={formData.estadoGomaTraseraDer} onValueChange={(value) => handleChange("estadoGomaTraseraDer", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXCELENTE">Excelente</SelectItem>
                    <SelectItem value="BUENO">Bueno</SelectItem>
                    <SelectItem value="REGULAR">Regular</SelectItem>
                    <SelectItem value="MALO">Malo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observaciones */}
      <Card>
        <CardHeader>
          <CardTitle>Observaciones</CardTitle>
        </CardHeader>
        <CardContent>
            <div>
              <Label htmlFor="observaciones">Observaciones Adicionales</Label>
              <Input
                id="observaciones"
                value={formData.observaciones}
                onChange={(e) => handleChange("observaciones", e.target.value)}
                placeholder="Ingrese observaciones adicionales sobre el estado del vehículo..."
                autoComplete="off"
              />
            </div>
        </CardContent>
      </Card>

      {/* Multas */}
      <Card>
        <CardHeader>
          <CardTitle>Multas y Sanciones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="tieneMultasActivas">Tiene Multas Activas</Label>
            <Switch
              id="tieneMultasActivas"
              checked={formData.tieneMultasActivas}
              onCheckedChange={(checked) => handleChange("tieneMultasActivas", checked)}
            />
          </div>
          
          {formData.tieneMultasActivas && (
            <div>
              <Label htmlFor="tipoMultas">Tipo de Multas</Label>
              <Textarea
                id="tipoMultas"
                value={formData.tipoMultas}
                onChange={(e) => handleChange("tipoMultas", e.target.value)}
                placeholder="Describa el tipo de multas activas (ej: multa por exceso de velocidad, estacionamiento indebido, etc.)"
                autoComplete="off"
                rows={3}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daños del Vehículo */}
      <Card>
        <CardHeader>
          <CardTitle>Daños del Vehículo</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="danosVehiculo">Descripción de Daños</Label>
            <Textarea
              id="danosVehiculo"
              value={formData.danosVehiculo}
              onChange={(e) => handleChange("danosVehiculo", e.target.value)}
              placeholder="Describa cualquier daño presente en el vehículo: choques, abolladuras, daños en la pintura, luces dañadas, etc."
              autoComplete="off"
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex items-center space-x-2">
        <Switch id="estado" checked={formData.estado} onCheckedChange={(checked) => handleChange("estado", checked)} />
        <Label htmlFor="estado">Inspección Activa</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{inspeccion ? "Actualizar" : "Crear"} Inspección</Button>
      </div>
    </form>
  )
}
