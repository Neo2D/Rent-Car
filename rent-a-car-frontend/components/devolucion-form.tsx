"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Calendar, DollarSign, Clock } from "lucide-react"
import type { Renta } from "@/lib/types"

interface DevolucionFormProps {
  renta: Renta
  onSubmit: (renta: Renta) => void
  onCancel: () => void
}

export function DevolucionForm({ renta, onSubmit, onCancel }: DevolucionFormProps) {
  const [comentario, setComentario] = useState(renta.comentario)

  const fechaRenta = new Date(renta.fechaRenta)
  const fechaDevolucion = new Date()
  const diasTranscurridos = Math.ceil((fechaDevolucion.getTime() - fechaRenta.getTime()) / (1000 * 60 * 60 * 24))
  const montoTotal = renta.montoPorDia * diasTranscurridos

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const rentaActualizada: Renta = {
      ...renta,
      fechaDevolucion: fechaDevolucion.toISOString().split("T")[0],
      cantidadDias: diasTranscurridos,
      comentario,
      estado: "DEVUELTO",
    }

    onSubmit(rentaActualizada)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Información de la devolución */}
      <Card>
        <CardHeader>
          <CardTitle>Información de Devolución</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fecha de Renta</p>
                <p className="font-semibold">{fechaRenta.toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Calendar className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fecha de Devolución</p>
                <p className="font-semibold">{fechaDevolucion.toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Clock className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Días Transcurridos</p>
                <p className="font-semibold">{diasTranscurridos} días</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Monto por Día</p>
                <p className="font-semibold">${renta.montoPorDia}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cálculo del monto total */}
      <Card>
        <CardHeader>
          <CardTitle>Cálculo Final</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>Monto por día:</span>
              <span>${renta.montoPorDia}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Días transcurridos:</span>
              <span>{diasTranscurridos} días</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total a cobrar:</span>
              <span className="text-2xl text-primary">${montoTotal.toLocaleString()}</span>
            </div>
          </div>

          {diasTranscurridos !== renta.cantidadDias && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Nota:</strong> Los días transcurridos ({diasTranscurridos}) son diferentes a los días
                originalmente pactados ({renta.cantidadDias}). El monto se calculará según los días reales.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comentarios */}
      <Card>
        <CardHeader>
          <CardTitle>Comentarios de Devolución</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="comentario">Observaciones</Label>
            <Textarea
              id="comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Agregue comentarios sobre el estado del vehículo al momento de la devolución..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-green-600 hover:bg-green-700">
          Procesar Devolución
        </Button>
      </div>
    </form>
  )
}
