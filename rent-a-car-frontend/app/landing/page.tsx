"use client"

import { useState } from "react"
import Link from "next/link"
import { Calendar, CheckCircle, Car, Shield, Clock, Headphones, MapPin, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function LandingPage() {
  const [pickupDate, setPickupDate] = useState("")
  const [returnDate, setReturnDate] = useState("")
  const [toyotaImageError, setToyotaImageError] = useState(false)
  const [audiImageError, setAudiImageError] = useState(false)

  const handleSearch = () => {
    if (pickupDate && returnDate) {
      // Redirigir al catálogo con las fechas seleccionadas
      window.location.href = `/catalogo?pickup=${pickupDate}&return=${returnDate}`
    } else {
      alert("Por favor selecciona ambas fechas")
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <CarGoLogoNew size={40} color="#2563eb" />
              <span className="text-2xl font-bold text-gray-900">CarGo<span className="text-blue-600">!</span></span>
            </Link>

            {/* Navigation and Login - Right aligned */}
            <div className="flex items-center space-x-4 md:space-x-8">
              <nav className="flex items-center space-x-4 md:space-x-8">
                <a href="#" className="text-xs md:text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                  Renta un vehículo
                </a>
                <a href="#como-funciona" className="text-xs md:text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                  Cómo funciona
                </a>
                <a href="#por-que-elegirnos" className="text-xs md:text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                  Por qué elegirnos
                </a>
              </nav>

              {/* Login Button */}
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm px-3 md:px-4 py-2">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Full Height */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-blue-50 min-h-screen flex items-center overflow-x-clip">
        {/* Ancho completo sin márgenes */}
        <div className="w-full relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 items-center min-h-[calc(100vh-4rem)]">
            {/* Left Content - Con márgenes del container */}
            <div className="space-y-8 relative z-20 px-4 sm:px-6 lg:px-8 xl:pl-24 2xl:pl-32">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Encuentra, reserva y renta un auto{" "}
                  <span className="text-blue-600">Fácilmente</span>
                </h1>
                <p className="text-lg md:text-xl text-gray-600 max-w-xl">
                  Obtén un auto donde y cuando lo necesites con tu dispositivo iOS y Android. 
                  Rápido, seguro y al mejor precio.
                </p>
              </div>

              {/* Date Selection */}
              <Card className="shadow-lg border-2 border-blue-100">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Selecciona tus fechas</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Pickup Date */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                          Fecha de recogida
                        </label>
                        <input
                          type="date"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                        />
                      </div>

                      {/* Return Date */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                          Fecha de devolución
                        </label>
                        <input
                          type="date"
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          min={pickupDate || new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <Button 
                      onClick={handleSearch}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold"
                    >
                      Buscar Vehículos
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Content - RAV4 Hero Image - A la derecha del todo */}
            <div className="relative flex items-center justify-end overflow-visible">
              <div className="relative min-h-[400px] sm:min-h-[450px] md:min-h-[500px] lg:min-h-[600px] flex items-center justify-end w-full overflow-visible">
                {/* Watermark Logo - Background */}
                <div className="absolute inset-0 flex items-center justify-end opacity-20 pointer-events-none translate-x-8 lg:translate-x-12">
                  <CarGoLogoNew size={1755} color="#2563eb" />
                </div>
                
                {!toyotaImageError ? (
                  <img 
                    src="/images/toyota-rav4.png" 
                    alt="Toyota RAV4 - CarGo" 
                    className="h-auto drop-shadow-2xl object-contain transform
                               translate-x-8 lg:translate-x-12 xl:translate-x-16
                               scale-[1.11]
                               w-full max-w-[700px] 
                               sm:max-w-[840px]
                               md:max-w-[980px]
                               lg:max-w-[1120px]
                               xl:max-w-[1260px]"
                    style={{ 
                      background: 'transparent',
                      mixBlendMode: 'normal'
                    }}
                    onError={() => {
                      setToyotaImageError(true)
                    }}
                  />
                ) : (
                  /* Placeholder SVG cuando la imagen no existe */
                  <div className="w-full max-w-[500px] flex flex-col items-center justify-center text-center p-8">
                    <svg 
                      className="w-full h-auto object-contain drop-shadow-2xl" 
                      viewBox="0 0 800 400" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="800" height="400" fill="#1e40af" opacity="0.1"/>
                      <path d="M150 250 L200 200 L250 200 L300 180 L400 180 L450 200 L500 200 L550 250 L550 320 L500 350 L300 350 L250 320 L200 320 L150 290 Z" fill="#1e40af" opacity="0.3"/>
                      <rect x="250" y="200" width="200" height="100" fill="#1e40af" opacity="0.2"/>
                      <circle cx="250" cy="320" r="30" fill="#1e40af" opacity="0.3"/>
                      <circle cx="550" cy="320" r="30" fill="#1e40af" opacity="0.3"/>
                      <text x="400" y="200" textAnchor="middle" fill="#1e40af" fontSize="24" fontWeight="bold">Toyota RAV4</text>
                    </svg>
                    <p className="text-sm text-gray-500 mt-4">
                      Agrega <code className="bg-gray-100 px-2 py-1 rounded">toyota-rav4.png</code> en <code className="bg-gray-100 px-2 py-1 rounded">/public/images/</code>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="como-funciona" className="min-h-screen bg-gray-50 flex items-center py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 mb-4 text-sm font-semibold text-blue-600 bg-blue-100 rounded-full">
              CÓMO FUNCIONA
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Renta con los siguientes 3 pasos
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-16">
            {/* Step 1 */}
            <Card className="text-center border-2 hover:border-blue-300 transition-all hover:shadow-xl">
              <CardContent className="p-8">
                <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-blue-100 rounded-2xl">
                  <Calendar className="h-10 w-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Selecciona fechas</h3>
                <p className="text-gray-600">
                  Elige tu fecha de recogida y el tiempo que deseas el vehículo
                </p>
              </CardContent>
            </Card>

            {/* Step 2 */}
            <Card className="text-center border-2 hover:border-blue-300 transition-all hover:shadow-xl">
              <CardContent className="p-8">
                <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-blue-100 rounded-2xl">
                  <Car className="h-10 w-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Elige tu vehículo</h3>
                <p className="text-gray-600">
                  Encuentra y elige tu auto favorito de nuestra amplia selección
                </p>
              </CardContent>
            </Card>

            {/* Step 3 */}
            <Card className="text-center border-2 hover:border-blue-300 transition-all hover:shadow-xl">
              <CardContent className="p-8">
                <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-blue-100 rounded-2xl">
                  <CheckCircle className="h-10 w-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Reserva tu auto</h3>
                <p className="text-gray-600">
                  Reserva tu auto y nosotros te lo entregamos directamente
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Car Brands Carousel */}
          <div className="mt-auto pt-8 overflow-hidden">
            <style dangerouslySetInnerHTML={{
              __html: `
                @keyframes scroll-brands {
                  from {
                    transform: translateX(0);
                  }
                  to {
                    transform: translateX(-50%);
                  }
                }
                .brands-scroll {
                  animation: scroll-brands 40s linear infinite;
                  display: flex;
                  width: max-content;
                }
                .brands-scroll:hover {
                  animation-play-state: paused;
                }
              `
            }} />
            
            <div className="relative">
              <div className="brands-scroll">
                {/* First set of logos */}
                <div className="flex items-center justify-center gap-16 md:gap-20 lg:gap-24 px-8 md:px-12">
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/honda logo.png" alt="Honda" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/hyundai logo.png" alt="Hyundai" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/kia logo.png" alt="Kia" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/mazda logo.png" alt="Mazda" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/nissan logo.png" alt="Nissan" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-110" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/peugeot logo.png" alt="Peugeot" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-115" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/suzuki logo.png" alt="Suzuki" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/toyota logo.png" alt="Toyota" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-110" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/audi logo.png" alt="Audi" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/volkswagen logo.png" alt="Volkswagen" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/Daihatsu logo.png" alt="Daihatsu" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-115" />
                  </div>
                </div>
                
                {/* Duplicate set for seamless loop */}
                <div className="flex items-center justify-center gap-16 md:gap-20 lg:gap-24 px-8 md:px-12">
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/honda logo.png" alt="Honda" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/hyundai logo.png" alt="Hyundai" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/kia logo.png" alt="Kia" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/mazda logo.png" alt="Mazda" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/nissan logo.png" alt="Nissan" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-110" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/peugeot logo.png" alt="Peugeot" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-115" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/suzuki logo.png" alt="Suzuki" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-[1.265]" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/toyota logo.png" alt="Toyota" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-110" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/audi logo.png" alt="Audi" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/volkswagen logo.png" alt="Volkswagen" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
                  </div>
                  <div className="flex-shrink-0 w-40 md:w-48 h-20 md:h-24 flex items-center justify-center">
                    <img src="/images/Daihatsu logo.png" alt="Daihatsu" className="max-w-full max-h-full object-contain opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 scale-115" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section id="por-que-elegirnos" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 mb-4 text-sm font-semibold text-blue-600 bg-blue-100 rounded-full">
              POR QUÉ ELEGIRNOS
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Ofrecemos la mejor experiencia con nuestros servicios de renta
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Car Image - Audi Negro Deportivo - Responsive */}
            <div className="relative overflow-visible 
                            -ml-8 sm:-ml-12 md:-ml-16 lg:-ml-24 xl:-ml-32">
              <div className="relative rounded-3xl overflow-visible min-h-[400px] sm:min-h-[450px] md:min-h-[500px] flex items-center justify-start">
                {!audiImageError ? (
                  <img 
                    src="/images/audi-negro.png" 
                    alt="Audi Negro Deportivo - CarGo" 
                    className="h-auto drop-shadow-2xl object-contain transform
                               w-[110%] scale-100 -translate-x-4 
                               sm:w-[120%] sm:scale-105 sm:-translate-x-6
                               md:w-[130%] md:scale-110 md:-translate-x-8
                               lg:w-[135%] lg:scale-115 lg:-translate-x-10
                               xl:w-[140%] xl:scale-125 xl:-translate-x-12"
                    style={{ 
                      background: 'transparent',
                      mixBlendMode: 'normal'
                    }}
                    onError={() => {
                      setAudiImageError(true)
                    }}
                  />
                ) : (
                  /* Placeholder SVG cuando la imagen no existe */
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                    <svg 
                      className="w-full h-auto drop-shadow-2xl object-contain" 
                      viewBox="0 0 800 400" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="800" height="400" fill="#000000"/>
                      <path d="M150 250 L200 200 L250 200 L300 180 L400 180 L450 200 L500 200 L550 250 L550 320 L500 350 L300 350 L250 320 L200 320 L150 290 Z" fill="#1a1a1a" opacity="0.8"/>
                      <rect x="250" y="200" width="200" height="100" fill="#2a2a2a" opacity="0.6"/>
                      <circle cx="250" cy="320" r="30" fill="#1a1a1a" opacity="0.8"/>
                      <circle cx="550" cy="320" r="30" fill="#1a1a1a" opacity="0.8"/>
                      <text x="400" y="200" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="bold">Audi Deportivo</text>
                    </svg>
                    <p className="text-sm text-gray-300 mt-4">
                      Agrega <code className="bg-gray-800 px-2 py-1 rounded">audi-negro.png</code> en <code className="bg-gray-800 px-2 py-1 rounded">/public/images/</code>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right - Features */}
            <div className="space-y-6">
              {/* Feature 1 */}
              <Card className="border-2 hover:border-blue-300 transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl">
                        <Shield className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Mejor precio garantizado</h3>
                      <p className="text-gray-600">
                        ¿Encontraste un precio más bajo? Te reembolsamos el 100% de la diferencia.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Feature 2 */}
              <Card className="border-2 hover:border-blue-300 transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl">
                        <CheckCircle className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Seguridad Garantizada</h3>
                      <p className="text-gray-600">
                        Tu seguridad es nuestra prioridad. Todos nuestros vehículos están asegurados y en óptimas condiciones.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Feature 3 */}
              <Card className="border-2 hover:border-blue-300 transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl">
                        <Clock className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Entrega de auto 24 horas</h3>
                      <p className="text-gray-600">
                        Reserva tu auto en cualquier momento y nosotros te lo entregamos directamente.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Feature 4 */}
              <Card className="border-2 hover:border-blue-300 transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl">
                        <Headphones className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Soporte técnico 24/7</h3>
                      <p className="text-gray-600">
                        ¿Tienes alguna pregunta? Contacta el soporte de CarGo en cualquier momento cuando tengas un problema.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Company Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <CarGoLogoNew size={40} color="#ffffff" />
                <span className="text-2xl font-bold">CarGo<span className="text-blue-400">!</span></span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 text-gray-300">
                  <MapPin className="h-5 w-5 mt-1 flex-shrink-0" />
                  <span className="text-sm">Av. Abraham Lincoln #1025, Santo Domingo, República Dominicana</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <Phone className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm">+1 (809) 555-1234</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-300">
                  <Mail className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm">info@cargo.com.do</span>
                </div>
              </div>
            </div>

            {/* Our Product */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Nuestro Producto</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Catálogo</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">SUVs</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Sedanes</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Deportivos</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Precios</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Descargar App</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Centro de Ayuda</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Guías</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Red de Socios</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Desarrolladores</a></li>
              </ul>
            </div>

            {/* About CarGo */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Acerca de CarGo</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#por-que-elegirnos" className="hover:text-blue-400 transition-colors">Por qué elegirnos</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Nuestra Historia</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Relaciones con Inversores</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Centro de Prensa</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Publicidad</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <p className="text-sm text-gray-400">
                Copyright 2025 • CarGo!, Todos los derechos reservados
              </p>
              
              {/* Social Media */}
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-400 mr-2">Síguenos</span>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

