"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Upload, X } from "lucide-react"
import type { Vehiculo } from "@/lib/types"

interface VehiculoFormProps {
  vehiculo?: Vehiculo | null
  onSubmit: (vehiculo: Omit<Vehiculo, "id">) => void
  onCancel: () => void
}

export function VehiculoForm({ vehiculo, onSubmit, onCancel }: VehiculoFormProps) {
  const { data } = useRentcarData()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    descripcion: "",
    noChasis: "",
    noMotor: "",
    noPlaca: "",
    montoPorDia: 0,
    imagenUrl: "",
    tipoVehiculoId: 0,
    marcaId: 0,
    modeloId: 0,
    tipoCombustibleId: 0,
    estado: true,
    disponible: true,
  })

  const [imagePreview, setImagePreview] = useState<string>("")
  const [modelosFiltrados, setModelosFiltrados] = useState(data.modelos)

  useEffect(() => {
    if (vehiculo) {
      setFormData({
        descripcion: vehiculo.descripcion,
        noChasis: vehiculo.noChasis,
        noMotor: vehiculo.noMotor,
        noPlaca: vehiculo.noPlaca,
        montoPorDia: vehiculo.montoPorDia || 0,
        imagenUrl: vehiculo.imagenUrl || "",
        tipoVehiculoId: vehiculo.tipoVehiculoId,
        marcaId: vehiculo.marcaId,
        modeloId: vehiculo.modeloId,
        tipoCombustibleId: vehiculo.tipoCombustibleId,
        estado: vehiculo.estado,
        disponible: vehiculo.disponible,
      })
      // Set image preview if vehicle has an image
      if (vehiculo.imagenUrl) {
        setImagePreview(vehiculo.imagenUrl)
      }
    }
  }, [vehiculo])

  useEffect(() => {
    if (formData.marcaId) {
      const modelos = data.modelos.filter((m) => m.marcaId === formData.marcaId && m.estado)
      setModelosFiltrados(modelos)
      // Si el modelo actual no pertenece a la marca seleccionada, limpiarlo
      if (formData.modeloId && !modelos.find((m) => m.id === formData.modeloId)) {
        setFormData((prev) => ({ ...prev, modeloId: 0 }))
      }
    } else {
      setModelosFiltrados([])
      setFormData((prev) => ({ ...prev, modeloId: 0 }))
    }
  }, [formData.marcaId, data.modelos])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validaciones
    if (!formData.descripcion.trim()) {
      alert("La descripción es requerida")
      return
    }

    if (!formData.noPlaca.trim()) {
      alert("El número de placa es requerido")
      return
    }

    if (!formData.noChasis.trim()) {
      alert("El número de chasis es requerido")
      return
    }

    if (!formData.noMotor.trim()) {
      alert("El número de motor es requerido")
      return
    }

    if (!formData.montoPorDia || formData.montoPorDia <= 0) {
      alert("El monto por día debe ser mayor a 0")
      return
    }

    // Validar que la placa no esté duplicada
    const placaExistente = data.vehiculos.find(
      (v) => v.noPlaca.toLowerCase() === formData.noPlaca.toLowerCase() && v.id !== vehiculo?.id,
    )
    if (placaExistente) {
      alert("Ya existe un vehículo con esta placa")
      return
    }

    // Validar que el chasis no esté duplicado
    const chasisExistente = data.vehiculos.find(
      (v) => v.noChasis.toLowerCase() === formData.noChasis.toLowerCase() && v.id !== vehiculo?.id,
    )
    if (chasisExistente) {
      alert("Ya existe un vehículo con este número de chasis")
      return
    }

    // Validar que el motor no esté duplicado
    const motorExistente = data.vehiculos.find(
      (v) => v.noMotor.toLowerCase() === formData.noMotor.toLowerCase() && v.id !== vehiculo?.id,
    )
    if (motorExistente) {
      alert("Ya existe un vehículo con este número de motor")
      return
    }

    onSubmit(formData)
  }

  const handleChange = (field: string, value: string | boolean | number) => {
    if (field.includes('Id') && typeof value === 'string') {
      // Convertir IDs string a number
      setFormData((prev) => ({ ...prev, [field]: parseInt(value) }))
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen válido')
        return
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no puede superar los 5MB')
        return
      }

      // Convertir a base64
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        setFormData((prev) => ({ ...prev, imagenUrl: base64String }))
        setImagePreview(base64String)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, imagenUrl: "" }))
    setImagePreview("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="descripcion">Descripción *</Label>
          <Input
            id="descripcion"
            value={formData.descripcion}
            onChange={(e) => handleChange("descripcion", e.target.value)}
            placeholder="Ej: Toyota Corolla 2020"
            required
          />
        </div>

        <div>
          <Label htmlFor="noPlaca">Número de Placa *</Label>
          <Input
            id="noPlaca"
            value={formData.noPlaca}
            onChange={(e) => handleChange("noPlaca", e.target.value.toUpperCase())}
            placeholder="Ej: A123456"
            required
          />
        </div>

        <div>
          <Label htmlFor="noChasis">Número de Chasis *</Label>
          <Input
            id="noChasis"
            value={formData.noChasis}
            onChange={(e) => handleChange("noChasis", e.target.value)}
            placeholder="Número de chasis"
            required
          />
        </div>

        <div>
          <Label htmlFor="noMotor">Número de Motor *</Label>
          <Input
            id="noMotor"
            value={formData.noMotor}
            onChange={(e) => handleChange("noMotor", e.target.value)}
            placeholder="Número de motor"
            required
          />
        </div>

        <div>
          <Label htmlFor="montoPorDia">Monto por Día (RD$) *</Label>
          <Input
            id="montoPorDia"
            type="number"
            value={formData.montoPorDia}
            onChange={(e) => handleChange("montoPorDia", parseFloat(e.target.value) || 0)}
            placeholder="Ej: 5000"
            min="0"
            step="100"
            required
          />
        </div>

        <div>
          <Label htmlFor="tipoVehiculoId">Tipo de Vehículo *</Label>
          <Select value={formData.tipoVehiculoId > 0 ? formData.tipoVehiculoId.toString() : ""} onValueChange={(value) => handleChange("tipoVehiculoId", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccione un tipo" />
            </SelectTrigger>
            <SelectContent>
              {data.tiposVehiculos
                .filter((tipo) => tipo.estado)
                .map((tipo) => (
                  <SelectItem key={tipo.id} value={tipo.id.toString()}>
                    {tipo.descripcion}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="marcaId">Marca *</Label>
          <Select value={formData.marcaId > 0 ? formData.marcaId.toString() : ""} onValueChange={(value) => handleChange("marcaId", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccione una marca" />
            </SelectTrigger>
            <SelectContent>
              {data.marcas
                .filter((marca) => marca.estado)
                .map((marca) => (
                  <SelectItem key={marca.id} value={marca.id.toString()}>
                    {marca.descripcion}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="modeloId">Modelo *</Label>
          <Select
            value={formData.modeloId > 0 ? formData.modeloId.toString() : ""}
            onValueChange={(value) => handleChange("modeloId", value)}
            disabled={!formData.marcaId}
          >
            <SelectTrigger>
              <SelectValue placeholder={formData.marcaId ? "Seleccione un modelo" : "Primero seleccione una marca"} />
            </SelectTrigger>
            <SelectContent>
              {modelosFiltrados.map((modelo) => (
                <SelectItem key={modelo.id} value={modelo.id.toString()}>
                  {modelo.descripcion}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="tipoCombustibleId">Tipo de Combustible *</Label>
          <Select
            value={formData.tipoCombustibleId > 0 ? formData.tipoCombustibleId.toString() : ""}
            onValueChange={(value) => handleChange("tipoCombustibleId", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccione un combustible" />
            </SelectTrigger>
            <SelectContent>
              {data.tiposCombustible
                .filter((tipo) => tipo.estado)
                .map((tipo) => (
                  <SelectItem key={tipo.id} value={tipo.id.toString()}>
                    {tipo.descripcion}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Campo de imagen */}
      <div className="space-y-4">
        <Label htmlFor="imagen">Imagen del Vehículo</Label>
        <div className="flex flex-col gap-4">
          {imagePreview ? (
            <div className="relative w-full max-w-md">
              <img
                src={imagePreview}
                alt="Vista previa del vehículo"
                className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="w-full max-w-md h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">No hay imagen seleccionada</p>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              {imagePreview ? "Cambiar Imagen" : "Seleccionar Imagen"}
            </Button>
            {imagePreview && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleRemoveImage}
              >
                Eliminar Imagen
              </Button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          <p className="text-xs text-gray-500">
            Formatos aceptados: JPG, PNG, GIF. Tamaño máximo: 5MB
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch id="estado" checked={formData.estado} onCheckedChange={(checked) => handleChange("estado", checked)} />
        <Label htmlFor="estado">Vehículo Activo</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{vehiculo ? "Actualizar" : "Agregar"} Vehículo</Button>
      </div>
    </form>
  )
}
