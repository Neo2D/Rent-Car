"use client"

import { CedulaValidatorDemo } from "@/components/cedula-validator-demo"

export default function CedulaTestPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Prueba del Validador de Cédula Dominicana</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Esta página permite probar el algoritmo de validación de cédulas dominicanas 
            que se implementó en los formularios de empleados y clientes.
          </p>
        </div>

        <CedulaValidatorDemo />

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="font-semibold text-yellow-800 mb-2">📝 Nota Importante</h3>
          <p className="text-yellow-700 text-sm">
            Esta es una página de prueba y desarrollo. En el sistema de producción, 
            la validación de cédulas se aplica automáticamente en los formularios de 
            empleados y clientes cuando se ingresa una cédula de 11 dígitos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="font-semibold text-green-800 mb-2">✅ Características Implementadas</h3>
            <ul className="text-green-700 text-sm space-y-1">
              <li>• Validación en tiempo real al escribir</li>
              <li>• Formateo automático (XXX-XXXXXXX-X)</li>
              <li>• Validación antes del envío del formulario</li>
              <li>• Mensajes de error claros</li>
              <li>• Prevención de duplicados</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-800 mb-2">🔧 Ubicación en el Sistema</h3>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• <strong>Empleados:</strong> Formulario de creación/edición</li>
              <li>• <strong>Clientes:</strong> Formulario de creación/edición</li>
              <li>• <strong>Archivo:</strong> lib/cedula-validation.ts</li>
              <li>• <strong>Algoritmo:</strong> Oficial dominicano</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
