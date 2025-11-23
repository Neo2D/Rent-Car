"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { User, Mail, Lock, Save, Eye, EyeOff } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { userSettingsService } from "@/lib/services/userSettings"
import { useRouter } from "next/navigation"
import { CarGoLogoNew } from "@/components/cargo-logo-new"

export default function AjustesPage() {
  const { user, updateUser } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        nombre: user.nombre || "",
        email: user.email || ""
      }))
    }
  }, [user])

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Limpiar errores cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password: string) => {
    // Al menos 6 caracteres
    return password.length >= 6
  }

  const handleUpdateNombre = async () => {
    if (!formData.nombre.trim()) {
      setErrors(prev => ({ ...prev, nombre: "El nombre es requerido" }))
      return
    }

    setIsLoading(true)
    try {
      const response = await userSettingsService.updateNombre(formData.nombre)
      
      if (response.success) {
        // Actualizar el contexto del usuario
        updateUser(response.data)
        setSuccessMessage("Nombre actualizado exitosamente")
        setTimeout(() => setSuccessMessage(""), 3000)
      }
    } catch (error: any) {
      setErrors(prev => ({ ...prev, nombre: error.message || "Error al actualizar el nombre" }))
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateEmail = async () => {
    if (!formData.email.trim()) {
      setErrors(prev => ({ ...prev, email: "El correo electrónico es requerido" }))
      return
    }

    if (!validateEmail(formData.email)) {
      setErrors(prev => ({ ...prev, email: "El formato del correo electrónico no es válido" }))
      return
    }

    setIsLoading(true)
    try {
      const response = await userSettingsService.updateEmail(formData.email)
      
      if (response.success) {
        // Actualizar el contexto del usuario
        updateUser(response.data)
        setSuccessMessage("Correo electrónico actualizado exitosamente")
        setTimeout(() => setSuccessMessage(""), 3000)
      }
    } catch (error: any) {
      setErrors(prev => ({ ...prev, email: error.message || "Error al actualizar el correo electrónico" }))
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdatePassword = async () => {
    const newErrors: Record<string, string> = {}

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = "La contraseña actual es requerida"
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = "La nueva contraseña es requerida"
    } else if (!validatePassword(formData.newPassword)) {
      newErrors.newPassword = "La contraseña debe tener al menos 6 caracteres"
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirme la nueva contraseña"
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    try {
      const response = await userSettingsService.updatePassword(
        formData.currentPassword, 
        formData.newPassword
      )
      
      if (response.success) {
        setSuccessMessage("Contraseña actualizada exitosamente")
        setFormData(prev => ({ ...prev, currentPassword: "", newPassword: "", confirmPassword: "" }))
        setTimeout(() => setSuccessMessage(""), 3000)
      }
    } catch (error: any) {
      setErrors(prev => ({ ...prev, password: error.message || "Error al actualizar la contraseña" }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <div 
                className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity mb-4"
                onClick={() => router.push('/dashboard')}
              >
                <CarGoLogoNew size={40} />
                <h1 className="text-2xl font-bold text-gray-900">CarGo!</h1>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Ajustes de Usuario</h2>
              <p className="text-gray-600 mt-2">Gestiona tu información personal y configuración de cuenta</p>
            </div>

            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-green-800">{successMessage}</p>
              </div>
            )}

            {/* Cambiar Nombre */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Cambiar Nombre
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="nombre">Nombre Completo</Label>
                  <Input
                    id="nombre"
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => handleChange("nombre", e.target.value)}
                    placeholder="Tu nombre completo"
                    className={errors.nombre ? "border-red-500" : ""}
                  />
                  {errors.nombre && (
                    <p className="text-sm text-red-500 mt-1">{errors.nombre}</p>
                  )}
                </div>
                <Button 
                  onClick={handleUpdateNombre}
                  disabled={isLoading || !formData.nombre.trim()}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? "Actualizando..." : "Actualizar Nombre"}
                </Button>
              </CardContent>
            </Card>

            {/* Cambiar Correo Electrónico */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Cambiar Correo Electrónico
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Nuevo Correo Electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="nuevo@correo.com"
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>
                <Button 
                  onClick={handleUpdateEmail}
                  disabled={isLoading || !formData.email.trim()}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? "Actualizando..." : "Actualizar Correo"}
                </Button>
              </CardContent>
            </Card>

            <Separator className="my-6" />

            {/* Cambiar Contraseña */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Cambiar Contraseña
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Contraseña Actual</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPasswords.current ? "text" : "password"}
                      value={formData.currentPassword}
                      onChange={(e) => handleChange("currentPassword", e.target.value)}
                      placeholder="Ingrese su contraseña actual"
                      className={errors.currentPassword ? "border-red-500" : ""}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('current')}
                    >
                      {showPasswords.current ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {errors.currentPassword && (
                    <p className="text-sm text-red-500 mt-1">{errors.currentPassword}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="newPassword">Nueva Contraseña</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPasswords.new ? "text" : "password"}
                      value={formData.newPassword}
                      onChange={(e) => handleChange("newPassword", e.target.value)}
                      placeholder="Ingrese su nueva contraseña"
                      className={errors.newPassword ? "border-red-500" : ""}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('new')}
                    >
                      {showPasswords.new ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {errors.newPassword && (
                    <p className="text-sm text-red-500 mt-1">{errors.newPassword}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    La contraseña debe tener al menos 6 caracteres
                  </p>
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showPasswords.confirm ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange("confirmPassword", e.target.value)}
                      placeholder="Confirme su nueva contraseña"
                      className={errors.confirmPassword ? "border-red-500" : ""}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('confirm')}
                    >
                      {showPasswords.confirm ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-500 mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                <Button 
                  onClick={handleUpdatePassword}
                  disabled={isLoading || !formData.currentPassword.trim() || !formData.newPassword.trim() || !formData.confirmPassword.trim()}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? "Actualizando..." : "Actualizar Contraseña"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
