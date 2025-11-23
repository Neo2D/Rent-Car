/**
 * Valida el número de tarjeta de crédito/débito usando el algoritmo de Luhn
 * @param cardNumber - Número de tarjeta sin espacios ni guiones
 * @returns true si el número es válido, false en caso contrario
 */
export const validateCreditCard = (cardNumber: string): boolean => {
  // Remover espacios y guiones
  const cleanNumber = cardNumber.replace(/[\s-]/g, '')
  
  // Verificar que solo contenga dígitos
  if (!/^\d+$/.test(cleanNumber)) {
    return false
  }
  
  // Verificar que tenga entre 13 y 19 dígitos (rango estándar para tarjetas)
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return false
  }
  
  // Algoritmo de Luhn
  let sum = 0
  let isEven = false
  
  // Procesar dígitos de derecha a izquierda
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber[i])
    
    if (isEven) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }
    
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

/**
 * Detecta el tipo de tarjeta basado en el número
 * @param cardNumber - Número de tarjeta sin espacios ni guiones
 * @returns string con el tipo de tarjeta detectado
 */
export const detectCardType = (cardNumber: string): string => {
  const cleanNumber = cardNumber.replace(/[\s-]/g, '')
  
  // Visa: empieza con 4
  if (/^4/.test(cleanNumber)) {
    return 'Visa'
  }
  
  // Mastercard: empieza con 5[1-5] o 2[2-7]
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
    return 'Mastercard'
  }
  
  // American Express: empieza con 34 o 37
  if (/^3[47]/.test(cleanNumber)) {
    return 'American Express'
  }
  
  // Discover: empieza con 6
  if (/^6/.test(cleanNumber)) {
    return 'Discover'
  }
  
  return 'Desconocida'
}

/**
 * Formatea el número de tarjeta agregando espacios cada 4 dígitos
 * @param cardNumber - Número de tarjeta
 * @returns string formateado con espacios
 */
export const formatCreditCard = (cardNumber: string): string => {
  const cleanNumber = cardNumber.replace(/[\s-]/g, '')
  
  // Agregar espacios cada 4 dígitos
  return cleanNumber.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/**
 * Valida y formatea el número de tarjeta
 * @param cardNumber - Número de tarjeta ingresado
 * @returns objeto con información de validación y formato
 */
export const validateAndFormatCreditCard = (cardNumber: string) => {
  const cleanNumber = cardNumber.replace(/[\s-]/g, '')
  const isValid = validateCreditCard(cleanNumber)
  const cardType = detectCardType(cleanNumber)
  const formatted = formatCreditCard(cleanNumber)
  
  return {
    isValid,
    cardType,
    formatted,
    cleanNumber
  }
}
