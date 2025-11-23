"use client"

import { useState } from "react"
import { validationCedula, formatCedula, validateAndFormatCedula } from "@/lib/cedula-validation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

/**
 * Componente de demostración para probar la validación de cédulas dominicanas
 * Este componente puede ser usado para testing y demostración
 */
export function CedulaValidatorDemo() {
  const [cedula, setCedula] = useState("")
  const [result, setResult] = useState<{
    isValid: boolean
    formatted: string
    message: string
  } | null>(null)

  const handleValidate = () => {
    if (!cedula.trim()) {
      setResult(null)
      return
    }

    const validation = validateAndFormatCedula(cedula)
    setResult(validation)
  }

  const handleClear = () => {
    setCedula("")
    setResult(null)
  }

  // Ejemplos de cédulas para pruebas
  const examples = [
    { cedula: "00123456789", description: "Cédula válida ejemplo" },
    { cedula: "001-2345678-9", description: "Cédula con formato" },
    { cedula: "12345678901", description: "Cédula inválida" },
  ]

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>🔍 Validador de Cédula Dominicana</CardTitle>
        <CardDescription>
          Prueba la validación del algoritmo de cédula dominicana. 
          Ingresa una cédula de 11 dígitos para verificar si es válida.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Campo de entrada */}
        <div className="space-y-2">
          <Label htmlFor="cedula-input">Cédula a Validar</Label>
          <div className="flex gap-2">
            <Input
              id="cedula-input"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              placeholder="12345678901 o 123-4567890-1"
              maxLength={13}
              className="flex-1"
            />
            <Button onClick={handleValidate} disabled={!cedula.trim()}>
              Validar
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Limpiar
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Formato: 11 dígitos (ej: 123-4567890-1)
          </p>
        </div>

        {/* Resultado de la validación */}
        {result && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Resultado:</span>
              <Badge variant={result.isValid ? "default" : "destructive"}>
                {result.isValid ? "✅ Válida" : "❌ Inválida"}
              </Badge>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-md space-y-2">
              <div>
                <span className="font-medium">Cédula formateada:</span>{" "}
                <code className="bg-white px-2 py-1 rounded text-sm">
                  {result.formatted}
                </code>
              </div>
              <div>
                <span className="font-medium">Mensaje:</span>{" "}
                <span className={result.isValid ? "text-green-600" : "text-red-600"}>
                  {result.message}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Ejemplos de prueba */}
        <div className="space-y-3">
          <h4 className="font-medium">Ejemplos para probar:</h4>
          <div className="grid gap-2">
            {examples.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="justify-start text-left h-auto p-3"
                onClick={() => {
                  setCedula(example.cedula)
                  setResult(validateAndFormatCedula(example.cedula))
                }}
              >
                <div>
                  <div className="font-mono text-sm">{example.cedula}</div>
                  <div className="text-xs text-gray-500">{example.description}</div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Información sobre el algoritmo */}
        <div className="bg-blue-50 p-4 rounded-md">
          <h4 className="font-medium text-blue-900 mb-2">ℹ️ Sobre el Algoritmo</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• La cédula debe tener exactamente 11 dígitos</li>
            <li>• Se aplican pesos alternos (1, 2, 1, 2, ...) a los primeros 10 dígitos</li>
            <li>• Si el producto es ≥ 10, se suman los dígitos del resultado</li>
            <li>• El dígito verificador se calcula como el complemento a 10 del residuo</li>
            <li>• El formato dominicano es XXX-XXXXXXX-X</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
