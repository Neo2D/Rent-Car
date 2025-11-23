const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { body, validationResult } = require('express-validator');

const prisma = new PrismaClient();
const router = express.Router();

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

const requireAdmin = (req, res, next) => {
  if (!req.user?.esAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de administrador.'
    });
  }
  next();
};

const requireEmpleado = (req, res, next) => {
  if (!req.user?.empleadoId && !req.user?.esAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere ser empleado del sistema.'
    });
  }
  next();
};

// Registro de usuario
router.post('/register', [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio'),
  body('email').isEmail().withMessage('Email válido es obligatorio'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
], async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Datos de entrada inválidos',
        errors: errors.array()
      });
    }

    const { nombre, email, password } = req.body;

    // Verificar si el usuario ya existe
    const existingUser = await prisma.usuario.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El usuario ya existe con este email'
      });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Usar transacción para crear empleado y usuario
    const result = await prisma.$transaction(async (tx) => {
      // Primero crear empleado
      const empleado = await tx.empleado.create({
        data: {
          nombre,
          cedula: `USR-${Date.now()}`, // Cédula temporal única
          tandaLabor: 'MATUTINA',
          telefono: '',
          porcientoComision: 0,
          fechaIngreso: new Date(),
          estado: true
        }
      });

      // Crear usuario vinculado al empleado
      const usuario = await tx.usuario.create({
        data: {
          nombre,
          email,
          password: hashedPassword,
          esAdmin: false,
          empleadoId: empleado.id,
          estado: true
        }
      });

      return { usuario, empleado };
    });

    const { usuario } = result;

    // Generar JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        esAdmin: usuario.esAdmin,
        empleadoId: usuario.empleadoId
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        esAdmin: usuario.esAdmin,
        empleadoId: usuario.empleadoId
      },
      token
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Inicio de sesión
router.post('/login', [
  body('email').isEmail().withMessage('Email válido es obligatorio'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria')
], async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Datos de entrada inválidos',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Buscar usuario
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { empleado: true }
    });

    if (!usuario || !usuario.password) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    if (!usuario.estado) {
      return res.status(401).json({
        success: false,
        message: 'Usuario inactivo'
      });
    }

    // Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, usuario.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Generar JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        esAdmin: usuario.esAdmin,
        empleadoId: usuario.empleadoId
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        esAdmin: usuario.esAdmin,
        empleadoId: usuario.empleadoId
      },
      token
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener información del usuario actual
router.get('/me', verifyJWT, async (req, res) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.user.id },
      include: { empleado: true }
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

  res.json({
    success: true,
    data: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        esAdmin: usuario.esAdmin,
        empleadoId: usuario.empleadoId
      }
    });
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Cerrar sesión
router.post('/logout', verifyJWT, (req, res) => {
  // En un sistema JWT stateless, el logout se maneja en el frontend
  // eliminando el token del almacenamiento local
  res.json({
    success: true,
    message: 'Sesión cerrada exitosamente'
  });
});

// Verificar token
router.get('/verify', verifyJWT, (req, res) => {
  res.json({
    success: true,
    message: 'Token válido',
    user: req.user
  });
});

module.exports = { router, verifyJWT, requireAdmin, requireEmpleado };