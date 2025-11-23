"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Empleado } from "@/lib/types"
import { validationCedula, formatCedula } from "@/lib/cedula-validation"

interface EmpleadoFormProps {
  empleado?: Empleado | null
  onSubmit: (empleado: Omit<Empleado, "id">) => void
  onCancel: () => void
}

export function EmpleadoForm({ empleado, onSubmit, onCancel }: EmpleadoFormProps) {
  const { data } = useRentcarData()
  const [formData, setFormData] = useState({
    nombre: "",
    cedula: "",
    tandaLabor: "Matutina" as "Matutina" | "Vespertina" | "Nocturna",
    porcientoComision: 0,
    fechaIngreso: new Date().toISOString().split("T")[0],
    estado: true,
  })
  const [cedulaError, setCedulaError] = useState("")

  useEffect(() => {
    if (empleado) {
      // Convertir tandaLabor del backend al formato del formulario
      let tandaLabor: "Matutina" | "Vespertina" | "Nocturna" = "Matutina"
      if (empleado.tandaLabor === "VESPERTINA" || empleado.tandaLabor === "Vespertina") {
        tandaLabor = "Vespertina"
      } else if (empleado.tandaLabor === "NOCTURNA" || empleado.tandaLabor === "Nocturna") {
        tandaLabor = "Nocturna"
      }

      setFormData({
        nombre: empleado.nombre,
        cedula: empleado.cedula,
        tandaLabor,
        porcientoComision: empleado.porcientoComision,
        fechaIngreso: new Date(empleado.fechaIngreso).toISOString().split("T")[0],
        estado: empleado.estado,
      })
    }
  }, [empleado])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validaciones
    if (!formData.nombre.trim()) {
      alert("El nombre es requerido")
      return
    }

    if (!formData.cedula.trim()) {
      alert("La cédula es requerida")
      return
    }

    // Validar formato y algoritmo de cédula dominicana
    if (!validationCedula(formData.cedula)) {
      alert("La cédula ingresada no es válida. Debe tener 11 dígitos y ser válida según el algoritmo dominicano.")
      return
    }

    if (formData.porcientoComision < 0 || formData.porcientoComision > 100) {
      alert("El porcentaje de comisión debe estar entre 0 y 100")
      return
    }

    if (!formData.fechaIngreso) {
      alert("La fecha de ingreso es requerida")
      return
    }

    // Validar que la cédula no esté duplicada
    const cedulaExistente = data.empleados.find((e) => e.cedula === formData.cedula && e.id !== empleado?.id)
    if (cedulaExistente) {
      alert("Ya existe un empleado con esta cédula")
      return
    }

    onSubmit(formData)
  }

  const handleChange = (field: string, value: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    
    // Validar cédula en tiempo real
    if (field === "cedula" && typeof value === "string") {
      const cleanCedula = value.replace(/[-\s]/g, "")
      if (cleanCedula.length === 11) {
        if (validationCedula(value)) {
          setCedulaError("")
          // Formatear automáticamente la cédula
          setFormData(prev => ({ ...prev, cedula: formatCedula(value) }))
        } else {
          setCedulaError("Cédula inválida")
        }
      } else if (cleanCedula.length > 0) {
        setCedulaError("La cédula debe tener exactamente 11 dígitos")
      } else {
        setCedulaError("")
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="nombre">Nombre Completo *</Label>
          <Input
            id="nombre"
            value={formData.nombre}
            onChange={(e) => handleChange("nombre", e.target.value)}
            placeholder="Nombre completo del empleado"
            required
          />
        </div>

        <div>
          <Label htmlFor="cedula">Cédula *</Label>
          <Input
            id="cedula"
            value={formData.cedula}
            onChange={(e) => handleChange("cedula", e.target.value)}
            placeholder="12345678901"
            maxLength={13} // Permite guiones en el formato
            className={cedulaError ? "border-red-500" : ""}
            required
          />
          {cedulaError && (
            <p className="text-sm text-red-500 mt-1">{cedulaError}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Formato: 11 dígitos (ej: 123-4567890-1)
          </p>
        </div>

        <div>
          <Label htmlFor="tandaLabor">Tanda Laboral *</Label>
          <Select
            value={formData.tandaLabor}
            onValueChange={(value) => handleChange("tandaLabor", value as "Matutina" | "Vespertina" | "Nocturna")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccione la tanda" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Matutina">Matutina</SelectItem>
              <SelectItem value="Vespertina">Vespertina</SelectItem>
              <SelectItem value="Nocturna">Nocturna</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="porcientoComision">Porcentaje de Comisión (%) *</Label>
          <Input
            id="porcientoComision"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={formData.porcientoComision}
            onChange={(e) => handleChange("porcientoComision", Number.parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="fechaIngreso">Fecha de Ingreso *</Label>
          <Input
            id="fechaIngreso"
            type="date"
            value={formData.fechaIngreso}
            onChange={(e) => handleChange("fechaIngreso", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch id="estado" checked={formData.estado} onCheckedChange={(checked) => handleChange("estado", checked)} />
        <Label htmlFor="estado">Empleado Activo</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{empleado ? "Actualizar" : "Agregar"} Empleado</Button>
      </div>
    </form>
  )
}
