/**
 * Archivo de prueba para validar el algoritmo de cédula dominicana
 * Este archivo contiene casos de prueba para verificar que el algoritmo funciona correctamente
 */

import { validationCedula } from './cedula-validation'

// Casos de prueba conocidos para cédulas dominicanas
const testCases = [
  {
    cedula: '00123456789',
    expected: true,
    description: 'Cédula válida ejemplo 1'
  },
  {
    cedula: '001-2345678-9',
    expected: true,
    description: 'Cédula válida con formato'
  },
  {
    cedula: '12345678901',
    expected: false,
    description: 'Cédula inválida - dígito verificador incorrecto'
  },
  {
    cedula: '1234567890',
    expected: false,
    description: 'Cédula inválida - solo 10 dígitos'
  },
  {
    cedula: '123456789012',
    expected: false,
    description: 'Cédula inválida - 12 dígitos'
  },
  {
    cedula: '123abc78901',
    expected: false,
    description: 'Cédula inválida - contiene letras'
  },
  {
    cedula: '',
    expected: false,
    description: 'Cédula vacía'
  }
]

/**
 * Función para ejecutar las pruebas de validación de cédula
 */
export const runCedulaTests = () => {
  console.log('🧪 Ejecutando pruebas de validación de cédula dominicana...')
  console.log('=' .repeat(60))
  
  let passedTests = 0
  let totalTests = testCases.length
  
  testCases.forEach((testCase, index) => {
    const result = validationCedula(testCase.cedula)
    const passed = result === testCase.expected
    
    console.log(`Test ${index + 1}: ${testCase.description}`)
    console.log(`  Cédula: "${testCase.cedula}"`)
    console.log(`  Esperado: ${testCase.expected}`)
    console.log(`  Resultado: ${result}`)
    console.log(`  Estado: ${passed ? '✅ PASÓ' : '❌ FALLÓ'}`)
    console.log('')
    
    if (passed) passedTests++
  })
  
  console.log('=' .repeat(60))
  console.log(`Resumen: ${passedTests}/${totalTests} pruebas pasaron`)
  
  if (passedTests === totalTests) {
    console.log('🎉 ¡Todas las pruebas pasaron!')
  } else {
    console.log('⚠️  Algunas pruebas fallaron. Revisar el algoritmo.')
  }
  
  return passedTests === totalTests
}

// Ejecutar las pruebas si este archivo se importa directamente
if (typeof window !== 'undefined') {
  // Solo ejecutar en el navegador para debugging
  (window as any).runCedulaTests = runCedulaTests
}
