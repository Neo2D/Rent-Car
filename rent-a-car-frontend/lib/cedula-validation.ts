/**
 * Valida una cédula dominicana usando el algoritmo oficial
 * @param cedula - La cédula a validar (puede incluir guiones o espacios)
 * @returns true si la cédula es válida, false en caso contrario
 */
export const validationCedula: (cedula: string) => boolean = (cedula) => {
  // Limpiar la cédula removiendo guiones y espacios
  const cleanCedula = cedula.replace(/[-\s]/g, "");

  // Verificar que tenga exactamente 11 dígitos
  if (!/^\d{11}$/.test(cleanCedula)) {
    return false;
  }

  // Obtener los primeros 10 dígitos y el último dígito verificador
  const digits = cleanCedula.substring(0, 10).split("").map(Number);
  const lastDigit = Number(cleanCedula.charAt(10));

  // Pesos para el algoritmo de validación
  const weights = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2];

  // Calcular la suma ponderada
  const sum = digits.reduce((acc, digit, index) => {
    let product = digit * weights[index];
    // Si el producto es mayor o igual a 10, sumar los dígitos
    if (product >= 10) {
      product = Math.floor(product / 10) + (product % 10);
    }
    return acc + product;
  }, 0);

  // Calcular el dígito verificador
  const remainder = sum % 10;
  const checkDigit = remainder === 0 ? 0 : 10 - remainder;

  // Verificar si el dígito calculado coincide con el último dígito
  return checkDigit === lastDigit;
};

/**
 * Formatea una cédula para mostrar (XXX-XXXXXXX-X)
 * @param cedula - La cédula sin formato
 * @returns La cédula formateada
 */
export const formatCedula: (cedula: string) => string = (cedula) => {
  const cleanCedula = cedula.replace(/[-\s]/g, "");
  
  if (cleanCedula.length !== 11) {
    return cedula; // Devolver sin formato si no tiene 11 dígitos
  }

  return `${cleanCedula.substring(0, 3)}-${cleanCedula.substring(3, 10)}-${cleanCedula.substring(10, 11)}`;
};

/**
 * Valida y formatea una cédula
 * @param cedula - La cédula a validar y formatear
 * @returns Objeto con la validación y el formato
 */
export const validateAndFormatCedula = (cedula: string) => {
  const isValid = validationCedula(cedula);
  const formatted = isValid ? formatCedula(cedula) : cedula;
  
  return {
    isValid,
    formatted,
    message: isValid ? "Cédula válida" : "Cédula inválida. Debe tener 11 dígitos y ser válida según el algoritmo dominicano."
  };
};
