const Joi = require('joi');

// Validaciones comunes
const idSchema = Joi.number().integer().positive().required();
const estadoSchema = Joi.boolean();
const descripcionSchema = Joi.string().min(2).max(200).trim();

// Middleware de validación
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Datos inválidos',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    next();
  };
};

// Validación para parámetros de URL
const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Parámetros inválidos',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    next();
  };
};

// Validación para query parameters
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Parámetros de consulta inválidos',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    next();
  };
};

// Esquemas para catálogos básicos
const tipoVehiculoSchema = {
  create: Joi.object({
    descripcion: descripcionSchema.required()
  }),
  update: Joi.object({
    descripcion: descripcionSchema,
    estado: estadoSchema
  })
};

const marcaSchema = {
  create: Joi.object({
    descripcion: descripcionSchema.required()
  }),
  update: Joi.object({
    descripcion: descripcionSchema,
    estado: estadoSchema
  })
};

const modeloSchema = {
  create: Joi.object({
    descripcion: descripcionSchema.required(),
    marcaId: idSchema
  }),
  update: Joi.object({
    descripcion: descripcionSchema,
    marcaId: idSchema,
    estado: estadoSchema
  })
};

const tipoCombustibleSchema = {
  create: Joi.object({
    descripcion: descripcionSchema.required()
  }),
  update: Joi.object({
    descripcion: descripcionSchema,
    estado: estadoSchema
  })
};

// Esquema para vehículos
const vehiculoSchema = {
  create: Joi.object({
    descripcion: descripcionSchema.required(),
    noChasis: Joi.string().min(10).max(50).required(),
    noMotor: Joi.string().min(5).max(50).required(),
    noPlaca: Joi.string().min(6).max(20).required(),
    tipoVehiculoId: idSchema,
    marcaId: idSchema,
    modeloId: idSchema,
    tipoCombustibleId: idSchema
  }),
  update: Joi.object({
    descripcion: descripcionSchema,
    noChasis: Joi.string().min(10).max(50),
    noMotor: Joi.string().min(5).max(50),
    noPlaca: Joi.string().min(6).max(20),
    tipoVehiculoId: idSchema,
    marcaId: idSchema,
    modeloId: idSchema,
    tipoCombustibleId: idSchema,
    estado: estadoSchema,
    disponible: Joi.boolean()
  })
};

// Esquema para clientes
const clienteSchema = {
  create: Joi.object({
    nombre: Joi.string().min(2).max(200).required(),
    cedula: Joi.string().pattern(/^\d{3}-\d{7}-\d{1}$/).required()
      .messages({ 'string.pattern.base': 'Cédula debe tener formato 000-0000000-0' }),
    noTarjetaCR: Joi.string().min(16).max(20),
    limiteCredito: Joi.number().min(0).max(999999.99).default(0),
    tipoPersona: Joi.string().valid('FISICA', 'JURIDICA').default('FISICA'),
    email: Joi.string().email(),
    telefono: Joi.string().pattern(/^[\d\-\(\)\s]+$/).min(10).max(20),
    direccion: Joi.string().max(500)
  }),
  update: Joi.object({
    nombre: Joi.string().min(2).max(200),
    cedula: Joi.string().pattern(/^\d{3}-\d{7}-\d{1}$/),
    noTarjetaCR: Joi.string().min(16).max(20),
    limiteCredito: Joi.number().min(0).max(999999.99),
    tipoPersona: Joi.string().valid('FISICA', 'JURIDICA'),
    email: Joi.string().email(),
    telefono: Joi.string().pattern(/^[\d\-\(\)\s]+$/).min(10).max(20),
    direccion: Joi.string().max(500),
    estado: estadoSchema
  })
};

// Esquema para empleados
const empleadoSchema = {
  create: Joi.object({
    nombre: Joi.string().min(2).max(200).required(),
    cedula: Joi.string().pattern(/^\d{3}-\d{7}-\d{1}$/).required(),
    tandaLabor: Joi.string().valid('MATUTINA', 'VESPERTINA', 'NOCTURNA').required(),
    porcientoComision: Joi.number().min(0).max(100).default(0),
    fechaIngreso: Joi.date().max('now').required(),
    email: Joi.string().email(),
    telefono: Joi.string().pattern(/^[\d\-\(\)\s]+$/).min(10).max(20)
  }),
  update: Joi.object({
    nombre: Joi.string().min(2).max(200),
    cedula: Joi.string().pattern(/^\d{3}-\d{7}-\d{1}$/),
    tandaLabor: Joi.string().valid('MATUTINA', 'VESPERTINA', 'NOCTURNA'),
    porcientoComision: Joi.number().min(0).max(100),
    fechaIngreso: Joi.date().max('now'),
    email: Joi.string().email(),
    telefono: Joi.string().pattern(/^[\d\-\(\)\s]+$/).min(10).max(20),
    estado: estadoSchema
  })
};

// Esquema para inspecciones
const inspeccionSchema = {
  create: Joi.object({
    vehiculoId: idSchema,
    clienteId: idSchema,
    empleadoId: idSchema,
    tieneRalladuras: Joi.boolean().default(false),
    cantidadCombustible: Joi.string().valid('UN_CUARTO', 'MEDIO', 'TRES_CUARTOS', 'LLENO').required(),
    tieneGomaRepuesto: Joi.boolean().default(true),
    tieneGato: Joi.boolean().default(true),
    tieneRoturasCristal: Joi.boolean().default(false),
    estadoGomaDelanteraIzq: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO').default('BUENO'),
    estadoGomaDelanteraDer: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO').default('BUENO'),
    estadoGomaTraseraIzq: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO').default('BUENO'),
    estadoGomaTraseraDer: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO').default('BUENO'),
    observaciones: Joi.string().max(1000)
  }),
  update: Joi.object({
    tieneRalladuras: Joi.boolean(),
    cantidadCombustible: Joi.string().valid('UN_CUARTO', 'MEDIO', 'TRES_CUARTOS', 'LLENO'),
    tieneGomaRepuesto: Joi.boolean(),
    tieneGato: Joi.boolean(),
    tieneRoturasCristal: Joi.boolean(),
    estadoGomaDelanteraIzq: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO'),
    estadoGomaDelanteraDer: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO'),
    estadoGomaTraseraIzq: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO'),
    estadoGomaTraseraDer: Joi.string().valid('EXCELENTE', 'BUENO', 'REGULAR', 'MALO'),
    observaciones: Joi.string().max(1000),
    estado: estadoSchema
  })
};

// Esquema para rentas
const rentaSchema = {
  create: Joi.object({
    empleadoId: idSchema,
    vehiculoId: idSchema,
    clienteId: idSchema,
    inspeccionId: idSchema,
    fechaDevolucionPrevista: Joi.date().greater('now').required(),
    montoPorDia: Joi.number().positive().max(9999.99).required(),
    cantidadDias: Joi.number().integer().positive().max(365).required(),
    comentario: Joi.string().max(1000)
  }),
  update: Joi.object({
    fechaDevolucion: Joi.date(),
    fechaDevolucionPrevista: Joi.date(),
    montoPorDia: Joi.number().positive().max(9999.99),
    cantidadDias: Joi.number().integer().positive().max(365),
    comentario: Joi.string().max(1000),
    estado: Joi.string().valid('ACTIVA', 'DEVUELTO', 'CANCELADA')
  }),
  devolucion: Joi.object({
    comentario: Joi.string().max(1000)
  })
};

// Esquemas para parámetros
const paramIdSchema = Joi.object({
  id: idSchema
});

// Esquemas para query parameters
const queryPaginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().allow(''),
  estado: Joi.boolean(),
  sortBy: Joi.string(),
  sortOrder: Joi.string().valid('asc', 'desc').default('asc')
});

const queryReportesSchema = Joi.object({
  fechaInicio: Joi.date().required(),
  fechaFin: Joi.date().greater(Joi.ref('fechaInicio')).required(),
  tipoVehiculoId: idSchema,
  clienteId: idSchema,
  empleadoId: idSchema,
  vehiculoId: idSchema
});

// Esquemas para disponibilidad de vehículos
const queryDisponibilidadSchema = Joi.object({
  fechaInicio: Joi.date().required(),
  fechaFin: Joi.date().greater(Joi.ref('fechaInicio')).required()
});

// Esquemas para búsqueda de vehículos
const queryBusquedaVehiculosSchema = Joi.object({
  tipoVehiculoId: idSchema,
  marcaId: idSchema,
  modeloId: idSchema,
  tipoCombustibleId: idSchema,
  disponible: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

// Esquemas para cambio de disponibilidad
const disponibilidadSchema = Joi.object({
  disponible: Joi.boolean().required(),
  motivo: Joi.string().max(500)
});

// Esquemas para cancelación de renta
const cancelacionSchema = Joi.object({
  motivo: Joi.string().min(5).max(500).required()
});

module.exports = {
  validate,
  validateParams,
  validateQuery,
  schemas: {
    tipoVehiculo: tipoVehiculoSchema,
    marca: marcaSchema,
    modelo: modeloSchema,
    tipoCombustible: tipoCombustibleSchema,
    vehiculo: vehiculoSchema,
    cliente: clienteSchema,
    empleado: empleadoSchema,
    inspeccion: inspeccionSchema,
    renta: rentaSchema,
    paramId: paramIdSchema,
    queryPagination: queryPaginationSchema,
    queryReportes: queryReportesSchema,
    queryDisponibilidad: queryDisponibilidadSchema,
    queryBusquedaVehiculos: queryBusquedaVehiculosSchema,
    disponibilidad: disponibilidadSchema,
    cancelacion: cancelacionSchema
  }
};