"use client"

import { useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  ArrowLeft,
  CreditCard,
  Mail,
  Phone,
  Lock,
  User,
  IdCard,
  CreditCard as CreditCardIcon,
  Building2
} from "lucide-react"
import { validationCedula } from "@/lib/cedula-validation"

export default function ProcesarPagoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Obtener datos de la URL
  const vehiculoId = searchParams.get('vehiculo')
  const vehiculoNombre = searchParams.get('vehiculoNombre')
  const total = searchParams.get('total')
  const pickupDate = searchParams.get('pickup')
  const returnDate = searchParams.get('return')
  const days = searchParams.get('days')
  const addons = searchParams.get('addons')

  const [isProcessing, setIsProcessing] = useState(false)

  // Estados del formulario - Información del Cliente
  const [nombreCompleto, setNombreCompleto] = useState("")
  const [cedula, setCedula] = useState("")
  const [limiteCredito, setLimiteCredito] = useState("")
  const [tipoPersona, setTipoPersona] = useState("FISICA")

  // Estados del formulario - Información de Pago
  const [paymentMethod, setPaymentMethod] = useState("credit-card")
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiryMonth, setExpiryMonth] = useState("")
  const [expiryYear, setExpiryYear] = useState("")
  const [cvv, setCvv] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")

  // Validación y formato de tarjeta
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '')
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned
    return formatted.slice(0, 19) // 16 dígitos + 3 espacios
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value)
    setCardNumber(formatted)
  }

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCvv(value)
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
    setPhone(value)
  }

  const handleCedulaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 11)
    setCedula(value)
  }

  const handleLimiteCreditoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d.]/g, '')
    setLimiteCredito(value)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validaciones de información del cliente
    if (!nombreCompleto || !cedula || !limiteCredito || !tipoPersona) {
      alert('Por favor completa todos los campos de información personal')
      return
    }

    if (!validationCedula(cedula)) {
      alert('La cédula ingresada no es válida')
      return
    }

    if (parseFloat(limiteCredito) < 0) {
      alert('El límite de crédito debe ser un valor positivo')
      return
    }

    // Validaciones de información de contacto
    if (!email || !phone) {
      alert('Por favor completa los campos de contacto')
      return
    }

    if (!email.includes('@')) {
      alert('Por favor ingresa un email válido')
      return
    }

    if (phone.length !== 10) {
      alert('El teléfono debe tener 10 dígitos')
      return
    }

    // Validaciones de tarjeta
    if (!cardName || !cardNumber || !expiryMonth || !expiryYear || !cvv) {
      alert('Por favor completa todos los campos de la tarjeta')
      return
    }

    if (cardNumber.replace(/\s/g, '').length !== 16) {
      alert('El número de tarjeta debe tener 16 dígitos')
      return
    }

    if (cvv.length < 3) {
      alert('El CVV debe tener al menos 3 dígitos')
      return
    }

    setIsProcessing(true)

    try {
      // Procesar pago y crear cliente + renta
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/payments/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Información del cliente
          cliente: {
            nombre: nombreCompleto,
            cedula: cedula,
            email: email,
            telefono: phone,
            limiteCredito: parseFloat(limiteCredito),
            tipoPersona: tipoPersona,
            noTarjetaCR: cardNumber.replace(/\s/g, ''),
            cvv: cvv
          },
          // Información de la renta
          // El backend obtendrá el montoPorDia del vehículo automáticamente
          renta: {
            vehiculoId: parseInt(vehiculoId || '0'),
            fechaRenta: pickupDate,
            fechaDevolucionPrevista: returnDate,
            cantidadDias: parseInt(days || '0'),
            comentario: `Reserva procesada desde portal web. Email: ${email}`
          },
          // Información de pago
          pago: {
            cardLast4: cardNumber.replace(/\s/g, '').slice(-4),
            total: parseFloat(total || '0')
          },
          addons: addons
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error procesando el pago')
      }

      // Preparar datos para la página de confirmación
      const confirmationData = new URLSearchParams({
        vehiculoId: vehiculoId || '',
        vehiculoNombre: vehiculoNombre || '',
        total: total || '',
        pickup: pickupDate || '',
        return: returnDate || '',
        days: days || '',
        addons: addons || '',
        email: email,
        phone: phone,
        cardLast4: cardNumber.replace(/\s/g, '').slice(-4),
        clienteId: data.data?.cliente?.id?.toString() || '',
        rentaId: data.data?.renta?.id?.toString() || ''
      })

      // Redirigir a la página de confirmación
      router.push(`/confirmacion?${confirmationData.toString()}`)
    } catch (error: any) {
      console.error('Error procesando pago:', error)
      alert(error.message || 'Error procesando el pago. Por favor intenta nuevamente.')
      setIsProcessing(false)
    }
  }

  // Generar años para el select (próximos 15 años)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 15 }, (_, i) => currentYear + i)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/landing" className="flex items-center space-x-2">
              <CarGoLogoNew size={40} color="#2563eb" />
              <span className="text-2xl font-bold text-gray-900">CarGo<span className="text-blue-600">!</span></span>
            </Link>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-green-600" />
              <span className="text-sm text-gray-600">Pago Seguro</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={`/pago?vehiculo=${vehiculoId}&pickup=${pickupDate}&return=${returnDate}&days=${days}`}>
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </Link>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Completar Pago</h1>
            <p className="text-gray-600">Total a pagar: <span className="text-2xl font-bold text-blue-600">${total}</span></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información del Cliente */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Información del Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="nombreCompleto" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Nombre Completo
                  </Label>
                  <Input
                    id="nombreCompleto"
                    placeholder="Juan Pérez"
                    value={nombreCompleto}
                    onChange={(e) => setNombreCompleto(e.target.value)}
                    required
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cedula" className="flex items-center gap-2">
                      <IdCard className="h-4 w-4" />
                      Cédula
                    </Label>
                    <Input
                      id="cedula"
                      placeholder="00123456789"
                      value={cedula}
                      onChange={handleCedulaChange}
                      required
                      autoComplete="off"
                      maxLength={11}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Formato: 11 dígitos sin guiones
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="tipoPersona" className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Tipo de Persona
                    </Label>
                    <Select value={tipoPersona} onValueChange={setTipoPersona} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FISICA">Física</SelectItem>
                        <SelectItem value="JURIDICA">Jurídica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="limiteCredito" className="flex items-center gap-2">
                    <CreditCardIcon className="h-4 w-4" />
                    Límite de Crédito
                  </Label>
                  <Input
                    id="limiteCredito"
                    type="text"
                    placeholder="0.00"
                    value={limiteCredito}
                    onChange={handleLimiteCreditoChange}
                    required
                    autoComplete="off"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Monto máximo de crédito disponible
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Método de Pago */}
            <Card>
              <CardHeader>
                <CardTitle>Método de Pago</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 p-4 border rounded-lg bg-white">
                  <div className="flex items-center gap-3">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Mastercard-logo.png" alt="Mastercard" className="h-8" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-8" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg" alt="Amex" className="h-8" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/57/Discover_Card_logo.svg" alt="Discover" className="h-8" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Información de la Tarjeta */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Información de la Tarjeta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cardName">Nombre en la tarjeta</Label>
                  <Input
                    id="cardName"
                    placeholder="Meet Patel"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                    autoComplete="off"
                  />
                </div>

                <div>
                  <Label htmlFor="cardNumber">Número de tarjeta</Label>
                  <Input
                    id="cardNumber"
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    required
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Fecha de expiración</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Select value={expiryMonth} onValueChange={setExpiryMonth} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Mes" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                            <SelectItem key={month} value={month.toString().padStart(2, '0')}>
                              {month.toString().padStart(2, '0')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select value={expiryYear} onValueChange={setExpiryYear} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Año" />
                        </SelectTrigger>
                        <SelectContent>
                          {years.map((year) => (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="cvv">Código de seguridad (CVV)</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cvv}
                      onChange={handleCvvChange}
                      type="password"
                      maxLength={4}
                      required
                      autoComplete="off"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Información de Contacto */}
            <Card>
              <CardHeader>
                <CardTitle>Información de Contacto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="ejemplo@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="off"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enviaremos la confirmación de tu reserva a este correo
                  </p>
                </div>

                <div>
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Teléfono
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="8091234567"
                    value={phone}
                    onChange={handlePhoneChange}
                    required
                    autoComplete="off"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formato: 10 dígitos sin guiones ni espacios
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Botón de Pago */}
            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
              size="lg"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="inline-block h-5 w-5 animate-spin rounded-full border-4 border-solid border-white border-r-transparent mr-2"></div>
                  Procesando...
                </>
              ) : (
                <>
                  <Lock className="mr-2 h-5 w-5" />
                  Procesar Pago - ${total}
                </>
              )}
            </Button>

            {/* Mensaje de seguridad */}
            <div className="text-center text-sm text-gray-600">
              <Lock className="inline-block h-4 w-4 mr-1 text-green-600" />
              Tu información está protegida con encriptación SSL
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

