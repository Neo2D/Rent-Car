"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Cliente } from "@/lib/types"
import { validationCedula, formatCedula } from "@/lib/cedula-validation"
import { validateCreditCard, formatCreditCard, detectCardType } from "@/lib/credit-card-validation"

interface ClienteFormProps {
  cliente?: Cliente | null
  onSubmit: (cliente: Omit<Cliente, "id">) => Promise<void>
  onCancel: () => void
}

export function ClienteForm({ cliente, onSubmit, onCancel }: ClienteFormProps) {
  const { data } = useRentcarData()
  const [formData, setFormData] = useState({
    nombre: "",
    cedula: "",
    email: "",
    noTarjetaCR: "",
    cvv: "",
    limiteCrediticio: 0,
    tipoPersona: "F" as "F" | "J",
    estado: true,
  })
  const [cedulaError, setCedulaError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [tarjetaError, setTarjetaError] = useState("")
  const [cvvError, setCvvError] = useState("")

  useEffect(() => {
    if (cliente) {
      setFormData({
        nombre: cliente.nombre,
        cedula: cliente.cedula,
        email: cliente.email || "",
        noTarjetaCR: cliente.noTarjetaCR,
        cvv: cliente.cvv || "",
        limiteCrediticio: cliente.limiteCrediticio || Number(cliente.limiteCredito) || 0,
        tipoPersona: (cliente.tipoPersona === "FISICA" || cliente.tipoPersona === "F") ? "F" : "J",
        estado: cliente.estado,
      })
    }
  }, [cliente])

  const handleSubmit = async (e: React.FormEvent) => {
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

    if (!formData.email.trim()) {
      alert("El correo electrónico es requerido")
      return
    }

    // Validar formato de correo electrónico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert("El formato del correo electrónico no es válido")
      return
    }

    if (!formData.noTarjetaCR.trim()) {
      alert("El número de tarjeta es requerido")
      return
    }

    // Validar formato de tarjeta de crédito/débito
    if (!validateCreditCard(formData.noTarjetaCR)) {
      alert("El número de tarjeta ingresado no es válido. Verifique que el formato sea correcto.")
      return
    }

    if (!formData.cvv.trim()) {
      alert("El CVV es requerido")
      return
    }

    // Validar formato del CVV (3-4 dígitos)
    if (!/^\d{3,4}$/.test(formData.cvv)) {
      alert("El CVV debe tener 3 o 4 dígitos")
      return
    }

    if (formData.limiteCrediticio < 0) {
      alert("El límite de crédito debe ser mayor o igual a 0")
      return
    }

    // Validar que la cédula no esté duplicada
    const cedulaExistente = data.clientes.find((c) => c.cedula === formData.cedula && c.id !== cliente?.id)
    if (cedulaExistente) {
      alert("Ya existe un cliente con esta cédula")
      return
    }

    // Validar que la tarjeta no esté duplicada
    const tarjetaExistente = data.clientes.find((c) => c.noTarjetaCR === formData.noTarjetaCR && c.id !== cliente?.id)
    if (tarjetaExistente) {
      alert("Ya existe un cliente con este número de tarjeta")
      return
    }

    await onSubmit(formData)
  }

  const handleChange = (field: string, value: string | number | boolean) => {
    let newValue = value
    
    // Validar cédula en tiempo real
    if (field === "cedula" && typeof value === "string") {
      const cleanCedula = value.replace(/[-\s]/g, "")
      if (cleanCedula.length === 11) {
        if (validationCedula(value)) {
          setCedulaError("")
          // Formatear automáticamente la cédula
          newValue = formatCedula(value)
        } else {
          setCedulaError("Cédula inválida")
        }
      } else if (cleanCedula.length > 0) {
        setCedulaError("La cédula debe tener exactamente 11 dígitos")
      } else {
        setCedulaError("")
      }
    }
    
    // Validar email en tiempo real
    if (field === "email" && typeof value === "string") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (value.length > 0) {
        if (!emailRegex.test(value)) {
          setEmailError("Formato de correo electrónico inválido")
        } else {
          setEmailError("")
        }
      } else {
        setEmailError("")
      }
    }
    
    // Validar tarjeta de crédito en tiempo real
    if (field === "noTarjetaCR" && typeof value === "string") {
      // Permitir solo dígitos y espacios
      const cleanValue = value.replace(/[^\d\s]/g, "")
      
      // Formatear automáticamente con espacios cada 4 dígitos
      const formatted = formatCreditCard(cleanValue)
      newValue = formatted
      
      const cleanNumber = cleanValue.replace(/\s/g, "")
      
      if (cleanNumber.length > 0) {
        if (cleanNumber.length < 13) {
          setTarjetaError("El número debe tener al menos 13 dígitos")
        } else if (cleanNumber.length > 19) {
          setTarjetaError("El número no puede tener más de 19 dígitos")
        } else if (cleanNumber.length >= 13 && cleanNumber.length <= 19) {
          if (validateCreditCard(cleanNumber)) {
            setTarjetaError("")
          } else {
            setTarjetaError("Número de tarjeta inválido")
          }
        }
      } else {
        setTarjetaError("")
      }
    }
    
    // Validar CVV en tiempo real
    if (field === "cvv" && typeof value === "string") {
      // Permitir solo dígitos
      const cleanValue = value.replace(/[^\d]/g, "")
      newValue = cleanValue
      
      if (cleanValue.length > 0) {
        if (cleanValue.length < 3) {
          setCvvError("El CVV debe tener al menos 3 dígitos")
        } else if (cleanValue.length > 4) {
          setCvvError("El CVV no puede tener más de 4 dígitos")
        } else if (cleanValue.length === 3 || cleanValue.length === 4) {
          setCvvError("")
        }
      } else {
        setCvvError("")
      }
    }
    
    setFormData((prev) => ({ ...prev, [field]: newValue }))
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
            placeholder="Nombre completo del cliente"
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
          <Label htmlFor="email">Correo Electrónico *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="cliente@ejemplo.com"
            className={emailError ? "border-red-500" : ""}
            required
          />
          {emailError && (
            <p className="text-sm text-red-500 mt-1">{emailError}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Se utilizará para enviar notificaciones sobre las rentas
          </p>
        </div>

        <div>
          <Label htmlFor="noTarjetaCR">Número de Tarjeta *</Label>
          <Input
            id="noTarjetaCR"
            value={formData.noTarjetaCR}
            onChange={(e) => handleChange("noTarjetaCR", e.target.value)}
            placeholder="1234 5678 9012 3456"
            maxLength={23} // Permite espacios en el formato
            className={tarjetaError ? "border-red-500" : ""}
            required
          />
          {tarjetaError && (
            <p className="text-sm text-red-500 mt-1">{tarjetaError}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Formato: 13-19 dígitos (ej: 1234 5678 9012 3456)
          </p>
        </div>

        <div>
          <Label htmlFor="cvv">CVV *</Label>
          <Input
            id="cvv"
            value={formData.cvv}
            onChange={(e) => handleChange("cvv", e.target.value)}
            placeholder="123"
            maxLength={4}
            className={cvvError ? "border-red-500" : ""}
            required
          />
          {cvvError && (
            <p className="text-sm text-red-500 mt-1">{cvvError}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Código de seguridad de 3-4 dígitos (ej: 123)
          </p>
        </div>

        <div>
          <Label htmlFor="limiteCrediticio">Límite de Crédito *</Label>
          <Input
            id="limiteCrediticio"
            type="number"
            min="0"
            step="0.01"
            value={formData.limiteCrediticio}
            onChange={(e) => handleChange("limiteCrediticio", Number.parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <Label htmlFor="tipoPersona">Tipo de Persona *</Label>
          <Select
            value={formData.tipoPersona}
            onValueChange={(value) => handleChange("tipoPersona", value as "F" | "J")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccione el tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="F">Persona Física</SelectItem>
              <SelectItem value="J">Persona Jurídica</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch id="estado" checked={formData.estado} onCheckedChange={(checked) => handleChange("estado", checked)} />
        <Label htmlFor="estado">Cliente Activo</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{cliente ? "Actualizar" : "Agregar"} Cliente</Button>
      </div>
    </form>
  )
}
