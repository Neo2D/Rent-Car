const express = require('express');
const { verifyJWT } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const router = express.Router();

// Actualizar email del usuario
router.put('/email', verifyJWT, async (req, res) => {
  try {
    const { newEmail } = req.body;
    const userId = req.user.id;

    if (!newEmail || !newEmail.trim()) {
      return res.status(400).json({
        success: false,
        message: 'El nuevo correo electrónico es requerido'
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({
        success: false,
        message: 'El formato del correo electrónico no es válido'
      });
    }

    // Verificar si el email ya existe
    const existingUser = await prisma.usuario.findUnique({
      where: { email: newEmail }
    });

    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({
        success: false,
        message: 'Este correo electrónico ya está en uso'
      });
    }

    // Actualizar el email
    const updatedUser = await prisma.usuario.update({
      where: { id: userId },
      data: { email: newEmail }
    });

    res.json({
      success: true,
      message: 'Correo electrónico actualizado exitosamente',
      data: {
        id: updatedUser.id,
        nombre: updatedUser.nombre,
        email: updatedUser.email,
        esAdmin: updatedUser.esAdmin
      }
    });
  } catch (error) {
    console.error('Error actualizando email:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Actualizar contraseña del usuario
router.put('/password', verifyJWT, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !currentPassword.trim()) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña actual es requerida'
      });
    }

    if (!newPassword || !newPassword.trim()) {
      return res.status(400).json({
        success: false,
        message: 'La nueva contraseña es requerida'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La nueva contraseña debe tener al menos 6 caracteres'
      });
    }

    // Obtener el usuario actual
    const user = await prisma.usuario.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Verificar la contraseña actual
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña actual es incorrecta'
      });
    }

    // Encriptar la nueva contraseña
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Actualizar la contraseña
    await prisma.usuario.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando contraseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Actualizar nombre del usuario
router.put('/nombre', verifyJWT, async (req, res) => {
  try {
    const { newNombre } = req.body;
    const userId = req.user.id;

    if (!newNombre || !newNombre.trim()) {
      return res.status(400).json({
        success: false,
        message: 'El nuevo nombre es requerido'
      });
    }

    // Actualizar el nombre
    const updatedUser = await prisma.usuario.update({
      where: { id: userId },
      data: { nombre: newNombre.trim() }
    });

    res.json({
      success: true,
      message: 'Nombre actualizado exitosamente',
      data: {
        id: updatedUser.id,
        nombre: updatedUser.nombre,
        email: updatedUser.email,
        esAdmin: updatedUser.esAdmin
      }
    });
  } catch (error) {
    console.error('Error actualizando nombre:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener información del usuario actual
router.get('/profile', verifyJWT, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.usuario.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nombre: true,
        email: true,
        esAdmin: true,
        estado: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
