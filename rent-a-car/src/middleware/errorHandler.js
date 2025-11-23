const { Prisma } = require('@prisma/client');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('Error:', err);

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        // Unique constraint violation
        const field = err.meta?.target?.[0] || 'campo';
        error = {
          message: `Ya existe un registro con este ${field}`,
          statusCode: 400
        };
        break;
      case 'P2025':
        // Record not found
        error = {
          message: 'Registro no encontrado',
          statusCode: 404
        };
        break;
      case 'P2003':
        // Foreign key constraint violation
        error = {
          message: 'No se puede eliminar porque tiene registros relacionados',
          statusCode: 400
        };
        break;
      default:
        error = {
          message: 'Error en la base de datos',
          statusCode: 500
        };
    }
  }

  // Validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      message,
      statusCode: 400
    };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Token inválido',
      statusCode: 401
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expirado',
      statusCode: 401
    };
  }

  // Joi validation errors
  if (err.isJoi) {
    error = {
      message: err.details[0].message,
      statusCode: 400
    };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;