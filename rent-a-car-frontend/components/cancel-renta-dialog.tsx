"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { AlertTriangle, X } from "lucide-react"
import type { Renta } from "@/lib/types"

interface CancelRentaDialogProps {
  renta: Renta | null
  isOpen: boolean
  onClose: () => void
  onConfirm: (comentario?: string) => void
  clienteNombre?: string
  vehiculoDescripcion?: string
}

export function CancelRentaDialog({ 
  renta, 
  isOpen, 
  onClose, 
  onConfirm, 
  clienteNombre,
  vehiculoDescripcion 
}: CancelRentaDialogProps) {
  const [comentario, setComentario] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleConfirm = async () => {
    setIsLoading(true)
    try {
      await onConfirm(comentario.trim() || undefined)
      setComentario("")
      onClose()
    } catch (error) {
      console.error('Error en confirmación:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setComentario("")
    onClose()
  }

  if (!renta) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 bg-red-100 rounded-full">
              <X className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <DialogTitle>Cancelar Renta</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-red-800">¿Estás seguro de cancelar esta renta?</p>
                <div className="mt-2 space-y-1 text-red-700">
                  <p><strong>Renta #:</strong> {renta.noRenta}</p>
                  <p><strong>Cliente:</strong> {clienteNombre || 'N/A'}</p>
                  <p><strong>Vehículo:</strong> {vehiculoDescripcion || 'N/A'}</p>
                  <p><strong>Fecha de renta:</strong> {new Date(renta.fechaRenta).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comentario">Motivo de cancelación (opcional)</Label>
            <Textarea
              id="comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Describe el motivo de la cancelación..."
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-gray-500">
              {comentario.length}/500 caracteres
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Importante:</strong> Al cancelar esta renta, el vehículo quedará disponible inmediatamente para nuevas rentas.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isLoading}
          >
            No, mantener activa
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Cancelando..." : "Sí, cancelar renta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
