const jwt = require('jsonwebtoken');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development';

// Middleware para verificar JWT
const verifyJWT = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token de acceso requerido'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
};

// Middleware para verificar si es admin
const requireAdmin = (req, res, next) => {
  if (!req.user?.esAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de administrador.'
    });
  }
  next();
};

// Middleware para verificar si es empleado
const requireEmpleado = (req, res, next) => {
  if (!req.user?.empleadoId && !req.user?.esAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere ser empleado del sistema.'
    });
  }
  next();
};

module.exports = {
  verifyJWT,
  requireAdmin,
  requireEmpleado
};
