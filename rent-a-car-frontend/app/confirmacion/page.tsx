"use client"

import { useEffect, useState, useRef } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  CheckCircle,
  Download,
  Home,
  Mail,
  Phone,
  Calendar,
  Car as CarIcon,
  CreditCard
} from "lucide-react"
import dynamic from 'next/dynamic'

// Importar dinámicamente para evitar errores de SSR
const jsPDF = typeof window !== 'undefined' ? require('jspdf').default : null
const html2canvas = typeof window !== 'undefined' ? require('html2canvas').default : null

export default function ConfirmacionPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const facturaRef = useRef<HTMLDivElement>(null)
  
  const vehiculoNombre = searchParams.get('vehiculoNombre')
  const total = searchParams.get('total')
  const pickup = searchParams.get('pickup')
  const returnDate = searchParams.get('return')
  const days = searchParams.get('days')
  const email = searchParams.get('email')
  const phone = searchParams.get('phone')
  const cardLast4 = searchParams.get('cardLast4')
  const addons = searchParams.get('addons')

  const [emailSent, setEmailSent] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [emailPreviewUrl, setEmailPreviewUrl] = useState<string | null>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  // Enviar email de confirmación
  useEffect(() => {
    const sendConfirmationEmail = async () => {
      try {
        console.log('Enviando email de confirmación a:', email)
        
        const response = await fetch('http://localhost:3001/api/payments/confirmation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            vehiculoNombre,
            total,
            pickup,
            returnDate,
            days,
            phone,
            cardLast4
          })
        })

        const data = await response.json()
        console.log('Respuesta del servidor:', data)

        if (response.ok) {
          setEmailSent(true)
          if (data.previewUrl) {
            setEmailPreviewUrl(data.previewUrl)
            console.log('📧 Email de prueba disponible en:', data.previewUrl)
          }
          console.log('✅ Email de confirmación enviado exitosamente')
        } else {
          console.error('Error en la respuesta:', data)
          setEmailError(true)
        }
      } catch (error) {
        console.error('Error enviando email de confirmación:', error)
        setEmailError(true)
      }
    }

    if (email && vehiculoNombre) {
      sendConfirmationEmail()
    }
  }, [email, vehiculoNombre, total, pickup, returnDate, days, phone, cardLast4])

  // Método alternativo para generar PDF con texto (fallback)
  const generateSimplePDF = () => {
    if (!jsPDF) return

    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      // Header
      pdf.setFontSize(24)
      pdf.setTextColor(37, 99, 235)
      pdf.text('CarGo!', 20, 20)
      
      pdf.setFontSize(12)
      pdf.setTextColor(0, 0, 0)
      pdf.text('Factura de Renta de Vehículo', 20, 30)
      
      // Línea
      pdf.setLineWidth(0.5)
      pdf.line(20, 35, 190, 35)
      
      // Información
      let y = 45
      pdf.setFontSize(10)
      pdf.text(`Factura #: ${new Date().getTime().toString().slice(-8)}`, 20, y)
      y += 7
      pdf.text(`Fecha: ${new Date().toLocaleDateString('es-DO')}`, 20, y)
      y += 15
      
      pdf.setFontSize(12)
      pdf.setFont(undefined, 'bold')
      pdf.text('Información del Cliente', 20, y)
      y += 7
      pdf.setFont(undefined, 'normal')
      pdf.setFontSize(10)
      pdf.text(`Email: ${email}`, 25, y)
      y += 5
      pdf.text(`Teléfono: ${phone}`, 25, y)
      y += 15
      
      pdf.setFontSize(12)
      pdf.setFont(undefined, 'bold')
      pdf.text('Detalles de la Reserva', 20, y)
      y += 7
      pdf.setFont(undefined, 'normal')
      pdf.setFontSize(10)
      pdf.text(`Vehículo: ${vehiculoNombre}`, 25, y)
      y += 5
      pdf.text(`Recogida: ${pickup ? new Date(pickup).toLocaleDateString('es-DO') : 'N/A'}`, 25, y)
      y += 5
      pdf.text(`Devolución: ${returnDate ? new Date(returnDate).toLocaleDateString('es-DO') : 'N/A'}`, 25, y)
      y += 5
      pdf.text(`Duración: ${days} ${parseInt(days || '0') === 1 ? 'día' : 'días'}`, 25, y)
      y += 15
      
      pdf.setFontSize(14)
      pdf.setFont(undefined, 'bold')
      pdf.setTextColor(37, 99, 235)
      pdf.text(`Total Pagado: $${total}`, 20, y)
      
      // Footer
      pdf.setFontSize(8)
      pdf.setTextColor(100, 100, 100)
      pdf.text('CarGo! Rent a Car - Santo Domingo, República Dominicana', 20, 280)
      pdf.text('Tel: (809) 123-4567 | Email: info@cargo.com.do', 20, 285)
      
      const fileName = `CarGo-Factura-${new Date().getTime()}.pdf`
      pdf.save(fileName)
      console.log('PDF simple generado exitosamente:', fileName)
      
      return true
    } catch (error) {
      console.error('Error generando PDF simple:', error)
      return false
    }
  }

  const generatePDF = async () => {
    if (!facturaRef.current) {
      alert('No se pudo encontrar la factura para generar el PDF')
      return
    }

    if (!jsPDF) {
      alert('Las librerías de PDF no están disponibles. Por favor recarga la página.')
      return
    }
    
    setIsGeneratingPDF(true)
    
    try {
      // Si html2canvas no está disponible, usar el método simple
      if (!html2canvas) {
        console.log('html2canvas no disponible, usando método simple')
        const success = generateSimplePDF()
        if (success) {
          return
        } else {
          throw new Error('No se pudo generar el PDF')
        }
      }

      console.log('Iniciando generación de PDF con html2canvas...')
      
      // Capturar el elemento como imagen
      const canvas = await html2canvas(facturaRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        windowWidth: facturaRef.current.scrollWidth,
        windowHeight: facturaRef.current.scrollHeight
      })
      
      console.log('Canvas generado:', canvas.width, 'x', canvas.height)
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })
      
      const imgWidth = 210 // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      
      // Si la imagen es muy alta, ajustarla para que quepa en múltiples páginas
      let heightLeft = imgHeight
      let position = 0
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= 297 // A4 height in mm
      
      while (heightLeft > 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= 297
      }
      
      const fileName = `CarGo-Factura-${new Date().getTime()}.pdf`
      pdf.save(fileName)
      
      console.log('PDF generado exitosamente:', fileName)
    } catch (error) {
      console.error('Error generando PDF con html2canvas:', error)
      console.log('Intentando método alternativo...')
      
      // Intentar con el método simple como fallback
      const success = generateSimplePDF()
      if (!success) {
        alert(`Error al generar el PDF: ${error.message || 'Error desconocido'}. Por favor intenta nuevamente.`)
      }
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="w-full border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-center">
            <Link href="/landing" className="flex items-center space-x-2">
              <CarGoLogoNew size={40} color="#2563eb" />
              <span className="text-2xl font-bold text-gray-900">CarGo<span className="text-blue-600">!</span></span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Mensaje de Éxito */}
          <Card className="mb-8 border-0 shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-green-100 p-6">
                  <CheckCircle className="h-20 w-20 text-green-600" />
                </div>
              </div>
              
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                ¡Pago Procesado Exitosamente!
              </h1>
              
              <p className="text-lg text-gray-600 mb-8">
                Tu reserva ha sido confirmada. Hemos enviado los detalles a tu correo electrónico.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/landing">
                  <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
                    <Home className="mr-2 h-5 w-5" />
                    Volver al Inicio
                  </Button>
                </Link>
                
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={generatePDF}
                  disabled={isGeneratingPDF}
                  className="w-full sm:w-auto"
                >
                  {isGeneratingPDF ? (
                    <>
                      <div className="inline-block h-5 w-5 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
                      Generando...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 h-5 w-5" />
                      Descargar Factura PDF
                    </>
                  )}
                </Button>
              </div>

              {emailSent && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-800 flex items-center justify-center gap-2">
                    <Mail className="h-4 w-4" />
                    ✅ Email de confirmación enviado a {email}
                  </p>
                  {emailPreviewUrl ? (
                    <div className="text-center mt-3">
                      <p className="text-xs text-green-700 mb-2">
                        Vista previa del email (cuenta de prueba):
                      </p>
                      <a 
                        href={emailPreviewUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                      >
                        Ver Email en el Navegador
                      </a>
                      <p className="text-xs text-green-600 mt-2">
                        (Usando servicio de prueba Ethereal - Para enviar a emails reales, configura Gmail en el servidor)
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-green-700 text-center mt-1">
                      El email fue enviado exitosamente a tu bandeja de entrada
                    </p>
                  )}
                </div>
              )}

              {emailError && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800 flex items-center justify-center gap-2">
                    <Mail className="h-4 w-4" />
                    La confirmación se procesó correctamente
                  </p>
                  <p className="text-xs text-yellow-700 text-center mt-1">
                    El email no pudo ser enviado (servidor de correo no configurado)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Factura para PDF */}
          <div ref={facturaRef} className="bg-white p-12 rounded-lg shadow-xl">
            <div className="mb-8 flex items-center justify-between border-b pb-6">
              <div className="flex items-center gap-3">
                <CarGoLogoNew size={50} color="#2563eb" />
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">CarGo!</h2>
                  <p className="text-sm text-gray-600">Renta de Vehículos</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Factura</p>
                <p className="text-lg font-bold text-gray-900">#{new Date().getTime().toString().slice(-8)}</p>
                <p className="text-sm text-gray-600">{new Date().toLocaleDateString('es-DO')}</p>
              </div>
            </div>

            <div className="mb-8 grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Información del Cliente</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {phone}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Método de Pago</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Tarjeta terminada en {cardLast4}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalles de la Reserva</h3>
              
              <div className="bg-blue-50 p-6 rounded-lg mb-4">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 p-3 rounded-lg">
                    <CarIcon className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-gray-900 mb-2">{vehiculoNombre}</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 flex items-center gap-2 mb-1">
                          <Calendar className="h-4 w-4" />
                          Recogida
                        </p>
                        <p className="font-semibold text-gray-900">
                          {pickup ? new Date(pickup).toLocaleDateString('es-DO', { 
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 flex items-center gap-2 mb-1">
                          <Calendar className="h-4 w-4" />
                          Devolución
                        </p>
                        <p className="font-semibold text-gray-900">
                          {returnDate ? new Date(returnDate).toLocaleDateString('es-DO', { 
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Duración: <span className="font-semibold">{days} {parseInt(days || '0') === 1 ? 'día' : 'días'}</span>
                    </p>
                  </div>
                </div>
              </div>

              {addons && addons !== '[]' && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-900 mb-2">Servicios Adicionales</p>
                  <div className="text-sm text-gray-600">
                    {/* Aquí se mostrarían los add-ons si se pasaran correctamente */}
                    <p>Ver detalles en el resumen de compra</p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold text-gray-900">Total Pagado</span>
                <span className="text-3xl font-bold text-blue-600">${total}</span>
              </div>
              <p className="text-sm text-gray-500 text-center">
                Gracias por confiar en CarGo! para tu renta de vehículo
              </p>
            </div>

            <div className="mt-8 pt-6 border-t text-center text-xs text-gray-500">
              <p>CarGo! Rent a Car</p>
              <p>Santo Domingo, República Dominicana</p>
              <p>Tel: (809) 123-4567 | Email: info@cargo.com.do</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

