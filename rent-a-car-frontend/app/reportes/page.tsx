"use client"

import { useState } from "react"
import { useRentcarData } from "@/hooks/use-rentcar-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Car, Users, DollarSign, FileText, Search, Download } from "lucide-react"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export default function ReportesPage() {
  console.log("[v0] ReportesPage component rendering")

  const { rentas, vehiculos, clientes, empleados, tiposVehiculos } = useRentcarData()

  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaFin, setFechaFin] = useState("")

  const handleFechaInicioChange = (value: string) => {
    setFechaInicio(value)
    // Si hay fecha fin y la nueva fecha inicio es mayor, limpiar fecha fin
    if (fechaFin && value && new Date(value) > new Date(fechaFin)) {
      setFechaFin("")
    }
  }

  const handleFechaFinChange = (value: string) => {
    setFechaFin(value)
    // Validar que la fecha fin sea posterior a la fecha inicio
    if (fechaInicio && value && new Date(value) <= new Date(fechaInicio)) {
      alert("La fecha fin debe ser posterior a la fecha inicio")
      setFechaFin("")
      return
    }
  }
  const [clienteSeleccionado, setClienteSeleccionado] = useState("")
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState("")
  const [tipoVehiculoSeleccionado, setTipoVehiculoSeleccionado] = useState("")
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState("")

  if (!rentas || !vehiculos || !clientes || !empleados || !tiposVehiculos) {
    return (
      <AuthGuard>
        <div className="flex-1 space-y-6 p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Cargando reportes...</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  // Filtrar rentas según criterios
  const rentasFiltradas = rentas.filter((renta) => {
    let cumpleFiltros = true

    if (fechaInicio && new Date(renta.fechaRenta) < new Date(fechaInicio)) {
      cumpleFiltros = false
    }
    if (fechaFin && new Date(renta.fechaRenta) > new Date(fechaFin)) {
      cumpleFiltros = false
    }
    if (clienteSeleccionado && clienteSeleccionado !== "all" && renta.clienteId !== parseInt(clienteSeleccionado)) {
      cumpleFiltros = false
    }
    if (vehiculoSeleccionado && vehiculoSeleccionado !== "all" && renta.vehiculoId !== parseInt(vehiculoSeleccionado)) {
      cumpleFiltros = false
    }
    if (empleadoSeleccionado && empleadoSeleccionado !== "all" && renta.empleadoId !== parseInt(empleadoSeleccionado)) {
      cumpleFiltros = false
    }
    if (tipoVehiculoSeleccionado && tipoVehiculoSeleccionado !== "all") {
      const vehiculo = vehiculos.find((v) => v.id === renta.vehiculoId)
      if (!vehiculo || vehiculo.tipoVehiculoId !== parseInt(tipoVehiculoSeleccionado)) {
        cumpleFiltros = false
      }
    }

    return cumpleFiltros
  })

  // Calcular estadísticas
  const totalRentas = rentasFiltradas.length
  const rentasActivas = rentasFiltradas.filter((r) => r.estado === "ACTIVA").length
  const rentasDevueltas = rentasFiltradas.filter((r) => r.estado === "DEVUELTO").length
  const ingresoTotal = rentasFiltradas.reduce((total, renta) => {
    return total + (renta.montoPorDia || 0) * (renta.cantidadDias || 0)
  }, 0)

  // Estadísticas por tipo de vehículo
  const estadisticasPorTipo = tiposVehiculos
    .map((tipo) => {
      const rentasTipo = rentasFiltradas.filter((renta) => {
        const vehiculo = vehiculos.find((v) => v.id === renta.vehiculoId)
        return vehiculo?.tipoVehiculoId === tipo.id
      })
      const ingresoTipo = rentasTipo.reduce((total, renta) => {
        return total + (renta.montoPorDia || 0) * (renta.cantidadDias || 0)
      }, 0)
      return {
        tipo: tipo.descripcion,
        cantidad: rentasTipo.length,
        ingreso: ingresoTipo,
      }
    })
    .filter((stat) => stat.cantidad > 0)

  // Estadísticas por empleado
  const estadisticasPorEmpleado = empleados
    .map((empleado) => {
      const rentasEmpleado = rentasFiltradas.filter((r) => r.empleadoId === empleado.id)
      const ingresoEmpleado = rentasEmpleado.reduce((total, renta) => {
        return total + (renta.montoPorDia || 0) * (renta.cantidadDias || 0)
      }, 0)
      const comisionEmpleado = ingresoEmpleado * ((empleado.porcientoComision || 0) / 100)
      return {
        empleado: empleado.nombre,
        cantidad: rentasEmpleado.length,
        ingreso: ingresoEmpleado,
        comision: comisionEmpleado,
      }
    })
    .filter((stat) => stat.cantidad > 0)

  const limpiarFiltros = () => {
    setFechaInicio("")
    setFechaFin("")
    setClienteSeleccionado("")
    setVehiculoSeleccionado("")
    setTipoVehiculoSeleccionado("")
    setEmpleadoSeleccionado("")
  }

  const exportarReporteSimple = () => {
    try {
      console.log('🔄 Generando PDF simple...')
      
      const fechaActual = format(new Date(), "dd/MM/yyyy HH:mm", { locale: es })
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      // Configurar fuente
      pdf.setFont('helvetica')
      pdf.setFontSize(16)
      
      // Título
      pdf.text('REPORTE DE RENTAS', 105, 20, { align: 'center' })
      pdf.setFontSize(12)
      pdf.text(`Sistema CarGo! - ${fechaActual}`, 105, 30, { align: 'center' })
      
      // Línea separadora
      pdf.line(20, 35, 190, 35)
      
      // Estadísticas
      pdf.setFontSize(14)
      pdf.text('ESTADÍSTICAS GENERALES', 20, 45)
      pdf.setFontSize(11)
      
      let yPosition = 55
      pdf.text(`Total de Rentas: ${totalRentas}`, 20, yPosition)
      yPosition += 8
      pdf.text(`Rentas Activas: ${rentasActivas}`, 20, yPosition)
      yPosition += 8
      pdf.text(`Rentas Devueltas: ${rentasDevueltas}`, 20, yPosition)
      yPosition += 8
      pdf.text(`Ingresos Totales: $${ingresoTotal.toLocaleString()}`, 20, yPosition)
      yPosition += 8
      pdf.text(`Promedio por Renta: $${totalRentas > 0 ? (ingresoTotal / totalRentas).toFixed(2) : "0.00"}`, 20, yPosition)
      
      yPosition += 15
      
      // Filtros aplicados
      const filtrosAplicados = []
      if (fechaInicio) filtrosAplicados.push(`Desde: ${format(new Date(fechaInicio), "dd/MM/yyyy", { locale: es })}`)
      if (fechaFin) filtrosAplicados.push(`Hasta: ${format(new Date(fechaFin), "dd/MM/yyyy", { locale: es })}`)
      if (clienteSeleccionado && clienteSeleccionado !== "all") {
        const cliente = clientes.find(c => c.id === parseInt(clienteSeleccionado))
        filtrosAplicados.push(`Cliente: ${cliente?.nombre || "N/A"}`)
      }
      if (vehiculoSeleccionado && vehiculoSeleccionado !== "all") {
        const vehiculo = vehiculos.find(v => v.id === parseInt(vehiculoSeleccionado))
        filtrosAplicados.push(`Vehículo: ${vehiculo?.descripcion || "N/A"}`)
      }
      
      if (filtrosAplicados.length > 0) {
        pdf.setFontSize(14)
        pdf.text('FILTROS APLICADOS', 20, yPosition)
        pdf.setFontSize(11)
        yPosition += 10
        
        filtrosAplicados.forEach(filtro => {
          pdf.text(`• ${filtro}`, 20, yPosition)
          yPosition += 6
        })
      }
      
      yPosition += 10
      
      // Detalle de rentas
      pdf.setFontSize(14)
      pdf.text('DETALLE DE RENTAS', 20, yPosition)
      yPosition += 10
      
      pdf.setFontSize(9)
      
      // Encabezados de tabla
      const headers = ['ID', 'Cliente', 'Vehículo', 'Fecha', 'Días', 'Total']
      const colWidths = [15, 40, 45, 25, 15, 25]
      let xPosition = 20
      
      headers.forEach((header, index) => {
        pdf.text(header, xPosition, yPosition)
        xPosition += colWidths[index]
      })
      
      yPosition += 5
      pdf.line(20, yPosition, 175, yPosition)
      yPosition += 5
      
      // Datos de rentas
      rentasFiltradas.slice(0, 20).forEach((renta, index) => {
        if (yPosition > 270) {
          pdf.addPage()
          yPosition = 20
        }
        
        const cliente = clientes.find(c => c.id === renta.clienteId)
        const vehiculo = vehiculos.find(v => v.id === renta.vehiculoId)
        const montoTotal = (renta.montoPorDia || 0) * (renta.cantidadDias || 0)
        
        xPosition = 20
        pdf.text(`#${renta.id}`, xPosition, yPosition)
        xPosition += colWidths[0]
        pdf.text((cliente?.nombre || "N/A").substring(0, 20), xPosition, yPosition)
        xPosition += colWidths[1]
        pdf.text((vehiculo?.descripcion || "N/A").substring(0, 20), xPosition, yPosition)
        xPosition += colWidths[2]
        pdf.text(format(new Date(renta.fechaRenta), "dd/MM", { locale: es }), xPosition, yPosition)
        xPosition += colWidths[3]
        pdf.text(`${renta.cantidadDias || 0}`, xPosition, yPosition)
        xPosition += colWidths[4]
        pdf.text(`$${montoTotal.toLocaleString()}`, xPosition, yPosition)
        
        yPosition += 6
      })
      
      // Footer
      pdf.setFontSize(8)
      pdf.text('Reporte generado automáticamente por el Sistema CarGo!', 105, 290, { align: 'center' })
      
      // Descargar
      const fileName = `reporte-rentas-${format(new Date(), "yyyy-MM-dd-HH-mm", { locale: es })}.pdf`
      pdf.save(fileName)
      
      console.log('✅ PDF simple generado exitosamente')
      
    } catch (error) {
      console.error('❌ Error en PDF simple:', error)
      alert('Error al generar el reporte PDF simple. Por favor, inténtalo de nuevo.')
    }
  }

  const exportarReporte = async () => {
    try {
      console.log('🔄 Iniciando generación de PDF...')
      
      // Crear elemento temporal para el reporte
      const reporteElement = document.createElement('div')
      reporteElement.style.position = 'absolute'
      reporteElement.style.left = '-9999px'
      reporteElement.style.top = '0'
      reporteElement.style.width = '800px' // Width fijo para evitar problemas de renderizado
      reporteElement.style.backgroundColor = 'white'
      reporteElement.style.padding = '20px'
      reporteElement.style.fontFamily = 'Arial, sans-serif'
      reporteElement.style.fontSize = '12px'
      reporteElement.style.color = '#333'
      reporteElement.style.overflow = 'visible'

      // Crear contenido del reporte
      const fechaActual = format(new Date(), "dd/MM/yyyy HH:mm", { locale: es })
      const filtrosAplicados = []
      
      if (fechaInicio) filtrosAplicados.push(`Desde: ${format(new Date(fechaInicio), "dd/MM/yyyy", { locale: es })}`)
      if (fechaFin) filtrosAplicados.push(`Hasta: ${format(new Date(fechaFin), "dd/MM/yyyy", { locale: es })}`)
      if (clienteSeleccionado && clienteSeleccionado !== "all") {
        const cliente = clientes.find(c => c.id === parseInt(clienteSeleccionado))
        filtrosAplicados.push(`Cliente: ${cliente?.nombre || "N/A"}`)
      }
      if (vehiculoSeleccionado && vehiculoSeleccionado !== "all") {
        const vehiculo = vehiculos.find(v => v.id === parseInt(vehiculoSeleccionado))
        filtrosAplicados.push(`Vehículo: ${vehiculo?.descripcion || "N/A"}`)
      }
      if (tipoVehiculoSeleccionado && tipoVehiculoSeleccionado !== "all") {
        const tipo = tiposVehiculos.find(t => t.id === parseInt(tipoVehiculoSeleccionado))
        filtrosAplicados.push(`Tipo: ${tipo?.descripcion || "N/A"}`)
      }
      if (empleadoSeleccionado && empleadoSeleccionado !== "all") {
        const empleado = empleados.find(e => e.id === parseInt(empleadoSeleccionado))
        filtrosAplicados.push(`Empleado: ${empleado?.nombre || "N/A"}`)
      }

      // Crear contenido HTML del reporte
      reporteElement.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px;">
          <h1 style="font-size: 24px; font-weight: bold; color: #2563eb; margin: 0 0 10px 0;">REPORTE DE RENTAS</h1>
          <p style="font-size: 16px; color: #666; margin: 0;">Sistema CarGo! - Generado el ${fechaActual}</p>
        </div>

        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="margin: 0 0 10px 0; color: #374151; font-size: 16px;">Filtros Aplicados:</h3>
          ${filtrosAplicados.length > 0 ? filtrosAplicados.map(f => `<div style="margin: 5px 0;">• ${f}</div>`).join('') : '<div style="margin: 5px 0;">• Sin filtros aplicados (todos los registros)</div>'}
        </div>

        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px;">
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #2563eb;">
            <div style="font-size: 24px; font-weight: bold; color: #2563eb;">${totalRentas}</div>
            <div style="font-size: 14px; color: #64748b; margin-top: 5px;">Total Rentas</div>
          </div>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #2563eb;">
            <div style="font-size: 24px; font-weight: bold; color: #2563eb;">${rentasActivas}</div>
            <div style="font-size: 14px; color: #64748b; margin-top: 5px;">Rentas Activas</div>
          </div>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #2563eb;">
            <div style="font-size: 24px; font-weight: bold; color: #2563eb;">${rentasDevueltas}</div>
            <div style="font-size: 14px; color: #64748b; margin-top: 5px;">Rentas Devueltas</div>
          </div>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; border-left: 4px solid #2563eb;">
            <div style="font-size: 24px; font-weight: bold; color: #2563eb;">$${ingresoTotal.toLocaleString()}</div>
            <div style="font-size: 14px; color: #64748b; margin-top: 5px;">Ingresos Totales</div>
          </div>
        </div>

        <h3 style="font-size: 18px; color: #374151; margin: 20px 0 15px 0;">Detalle de Rentas</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 11px;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">ID</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Cliente</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Vehículo</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Empleado</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Fecha Renta</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Días</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Monto/Día</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Total</th>
              <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left; font-weight: bold;">Estado</th>
            </tr>
          </thead>
          <tbody>
            ${rentasFiltradas.map((renta, index) => {
              const cliente = clientes.find(c => c.id === renta.clienteId)
              const vehiculo = vehiculos.find(v => v.id === renta.vehiculoId)
              const empleado = empleados.find(e => e.id === renta.empleadoId)
              const montoTotal = (renta.montoPorDia || 0) * (renta.cantidadDias || 0)
              
              return `
                <tr style="${index % 2 === 0 ? 'background-color: #f9fafb;' : ''}">
                  <td style="border: 1px solid #d1d5db; padding: 8px;">#${renta.id}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${cliente?.nombre || "N/A"}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${vehiculo?.descripcion || "N/A"} - ${vehiculo?.noPlaca || "N/A"}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${empleado?.nombre || "N/A"}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${format(new Date(renta.fechaRenta), "dd/MM/yyyy", { locale: es })}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${renta.cantidadDias || 0}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">$${(renta.montoPorDia || 0).toLocaleString()}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">$${montoTotal.toLocaleString()}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${renta.estado === "DEVUELTO" ? "Devuelto" : "Activo"}</td>
                </tr>
              `
            }).join('')}
          </tbody>
        </table>

        <div style="margin-top: 30px; padding: 20px; background-color: #f0f9ff; border-radius: 8px;">
          <h3 style="margin: 0 0 15px 0; color: #1e40af; font-size: 16px;">Resumen Ejecutivo</h3>
          <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px solid #e0e7ff;">
            <span>Total de rentas procesadas:</span>
            <span><strong>${totalRentas}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px solid #e0e7ff;">
            <span>Rentas activas:</span>
            <span><strong>${rentasActivas}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px solid #e0e7ff;">
            <span>Rentas devueltas:</span>
            <span><strong>${rentasDevueltas}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px solid #e0e7ff;">
            <span>Ingresos totales:</span>
            <span><strong>$${ingresoTotal.toLocaleString()}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px solid #e0e7ff;">
            <span>Promedio por renta:</span>
            <span><strong>$${totalRentas > 0 ? (ingresoTotal / totalRentas).toFixed(2) : "0.00"}</strong></span>
          </div>
        </div>

        <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e5e7eb; padding-top: 20px;">
          <p style="margin: 0;">Reporte generado automáticamente por el Sistema CarGo!</p>
          <p style="margin: 5px 0 0 0;">Fecha de generación: ${fechaActual}</p>
        </div>
      `

      // Agregar el elemento al DOM temporalmente
      document.body.appendChild(reporteElement)

      // Esperar un momento para que se renderice
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Generar el PDF con configuración mejorada
      const canvas = await html2canvas(reporteElement, {
        scale: 1.5, // Reducir escala para evitar problemas de memoria
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 800,
        height: reporteElement.scrollHeight,
        scrollX: 0,
        scrollY: 0
      })

      // Crear PDF
      const imgData = canvas.toDataURL('image/jpeg', 0.8) // Usar JPEG con compresión
      
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 210 // A4 width in mm
      const pageHeight = 295 // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      // Agregar la imagen al PDF
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      // Agregar páginas adicionales si es necesario
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      // Descargar el PDF
      const fileName = `reporte-rentas-${format(new Date(), "yyyy-MM-dd-HH-mm", { locale: es })}.pdf`
      pdf.save(fileName)

      // Limpiar el elemento temporal
      document.body.removeChild(reporteElement)

    } catch (error: any) {
      console.error('Error generando PDF:', error)
      console.error('Error details:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      })
      
      // Limpiar elemento si existe
      const existingElement = document.querySelector('div[style*="position: absolute"][style*="left: -9999px"]')
      if (existingElement) {
        document.body.removeChild(existingElement)
        console.log('🧹 Elemento temporal limpiado')
      }
      
      // Intentar método simple como respaldo
      try {
        exportarReporteSimple()
      } catch (fallbackError) {
        console.error('Error también en método simple:', fallbackError)
        
        // Mostrar error más específico
        let errorMessage = 'Error al generar el reporte PDF. '
        const errorMsg = error?.message || ''
        if (errorMsg.includes('html2canvas')) {
          errorMessage += 'Error en la conversión de HTML a imagen.'
        } else if (errorMsg.includes('jsPDF')) {
          errorMessage += 'Error en la creación del PDF.'
        } else if (errorMsg.includes('memory') || errorMsg.includes('canvas')) {
          errorMessage += 'El reporte es muy grande. Intenta aplicar más filtros.'
        } else {
          errorMessage += 'Error técnico: ' + errorMsg
        }
        
        alert(errorMessage + ' Por favor, inténtalo de nuevo.')
      }
    }
  }

  console.log("[v0] Rendering reportes page with data:", { totalRentas, rentasActivas, rentasDevueltas, ingresoTotal })

  return (
    <AuthGuard>
      <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <CarGoLogoNew size={32} />
            <span className="font-semibold text-foreground">CarGo!</span>
          </Link>
          <div className="h-6 w-px bg-border" />
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
            <p className="text-muted-foreground">Consultas y reportes del sistema de rentas</p>
          </div>
        </div>
        <Button variant="outline" className="gap-2 bg-transparent" onClick={exportarReporte}>
          <Download className="h-4 w-4" />
          Exportar
        </Button>
      </div>

      <Tabs defaultValue="consultas" className="space-y-6">
        <TabsList>
          <TabsTrigger value="consultas">Consultas por Criterios</TabsTrigger>
          <TabsTrigger value="estadisticas">Estadísticas</TabsTrigger>
        </TabsList>

        <TabsContent value="consultas" className="space-y-6">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Filtros de Búsqueda
              </CardTitle>
              <CardDescription>Selecciona los criterios para generar el reporte</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fechaInicio">Fecha Inicio</Label>
                  <Input
                    id="fechaInicio"
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => handleFechaInicioChange(e.target.value)}
                    max={fechaFin || undefined}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fechaFin">Fecha Fin</Label>
                  <Input 
                    id="fechaFin" 
                    type="date" 
                    value={fechaFin} 
                    onChange={(e) => handleFechaFinChange(e.target.value)}
                    min={fechaInicio || undefined}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cliente</Label>
                  <Select value={clienteSeleccionado} onValueChange={setClienteSeleccionado}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los clientes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los clientes</SelectItem>
                      {clientes.map((cliente) => (
                        <SelectItem key={cliente.id} value={cliente.id.toString()}>
                          {cliente.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Vehículo</Label>
                  <Select value={vehiculoSeleccionado} onValueChange={setVehiculoSeleccionado}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los vehículos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los vehículos</SelectItem>
                      {vehiculos.map((vehiculo) => (
                        <SelectItem key={vehiculo.id} value={vehiculo.id.toString()}>
                          {vehiculo.descripcion} - {vehiculo.noPlaca}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tipo de Vehículo</Label>
                  <Select value={tipoVehiculoSeleccionado} onValueChange={setTipoVehiculoSeleccionado}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los tipos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los tipos</SelectItem>
                      {tiposVehiculos.map((tipo) => (
                        <SelectItem key={tipo.id} value={tipo.id.toString()}>
                          {tipo.descripcion}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Empleado</Label>
                  <Select value={empleadoSeleccionado} onValueChange={setEmpleadoSeleccionado}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los empleados" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los empleados</SelectItem>
                      {empleados.map((empleado) => (
                        <SelectItem key={empleado.id} value={empleado.id.toString()}>
                          {empleado.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={limpiarFiltros} variant="outline">
                  Limpiar Filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Resultados */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Rentas</p>
                    <p className="text-2xl font-bold">{totalRentas}</p>
                  </div>
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Rentas Activas</p>
                    <p className="text-2xl font-bold text-green-600">{rentasActivas}</p>
                  </div>
                  <Car className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Rentas Devueltas</p>
                    <p className="text-2xl font-bold text-blue-600">{rentasDevueltas}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Ingresos Total</p>
                    <p className="text-2xl font-bold text-green-600">${ingresoTotal.toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de Rentas */}
          <Card>
            <CardHeader>
              <CardTitle>Rentas Encontradas ({totalRentas})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rentasFiltradas.map((renta) => {
                  const cliente = clientes.find((c) => c.id === renta.clienteId)
                  const vehiculo = vehiculos.find((v) => v.id === renta.vehiculoId)
                  const empleado = empleados.find((e) => e.id === renta.empleadoId)
                  const montoTotal = (renta.montoPorDia || 0) * (renta.cantidadDias || 0)

                  return (
                    <div key={renta.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">#{renta.id}</Badge>
                          <Badge
                            variant={
                              renta.estado === "ACTIVA"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {renta.estado === "DEVUELTO" ? "Devuelto" : "Activo"}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${montoTotal.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">
                            ${renta.montoPorDia}/día × {renta.cantidadDias} días
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Cliente</p>
                          <p className="text-muted-foreground">{cliente?.nombre || "N/A"}</p>
                        </div>
                        <div>
                          <p className="font-medium">Vehículo</p>
                          <p className="text-muted-foreground">
                            {vehiculo?.descripcion || "N/A"} - {vehiculo?.noPlaca || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Empleado</p>
                          <p className="text-muted-foreground">{empleado?.nombre || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Renta: {format(new Date(renta.fechaRenta), "dd/MM/yyyy", { locale: es })}</span>
                        {renta.fechaDevolucion && (
                          <span>
                            Devolución: {format(new Date(renta.fechaDevolucion), "dd/MM/yyyy", { locale: es })}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
                {rentasFiltradas.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No se encontraron rentas con los criterios seleccionados
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="estadisticas" className="space-y-6">
          {/* Estadísticas por Tipo de Vehículo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Rentas por Tipo de Vehículo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {estadisticasPorTipo.length > 0 ? (
                  estadisticasPorTipo.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{stat.tipo}</p>
                        <p className="text-sm text-muted-foreground">{stat.cantidad} rentas</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">${stat.ingreso.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">
                          ${(stat.ingreso / stat.cantidad).toFixed(0)} promedio
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No hay datos para mostrar estadísticas por tipo de vehículo
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Estadísticas por Empleado */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Desempeño por Empleado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {estadisticasPorEmpleado.length > 0 ? (
                  estadisticasPorEmpleado.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{stat.empleado}</p>
                        <p className="text-sm text-muted-foreground">{stat.cantidad} rentas</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-semibold">${stat.ingreso.toLocaleString()}</p>
                        <p className="text-sm text-green-600">Comisión: ${stat.comision.toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No hay datos para mostrar estadísticas por empleado
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </AuthGuard>
  )
}
