const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los tipos de combustible (endpoint público para catálogo)
router.get('/', async (req, res) => {
  try {
    const tiposCombustible = await prisma.tipoCombustible.findMany({
      orderBy: { descripcion: 'asc' }
    });

    res.json({
      success: true,
      data: tiposCombustible
    });
  } catch (error) {
    console.error('Error obteniendo tipos de combustible:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener tipo de combustible por ID (endpoint público para catálogo)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tipoCombustible = await prisma.tipoCombustible.findUnique({
      where: { id: parseInt(id) }
    });

    if (!tipoCombustible) {
      return res.status(404).json({
        success: false,
        message: 'Tipo de combustible no encontrado'
      });
    }

    res.json({
      success: true,
      data: tipoCombustible
    });
  } catch (error) {
    console.error('Error obteniendo tipo de combustible:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo tipo de combustible
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { descripcion } = req.body;

    if (!descripcion) {
      return res.status(400).json({
        success: false,
        message: 'La descripción es obligatoria'
      });
    }

    const tipoCombustible = await prisma.tipoCombustible.create({
      data: {
        descripcion,
        estado: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Tipo de combustible creado exitosamente',
      data: tipoCombustible
    });
  } catch (error) {
    console.error('Error creando tipo de combustible:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un tipo de combustible con esa descripción'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar tipo de combustible
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, estado } = req.body;

    const tipoCombustible = await prisma.tipoCombustible.update({
      where: { id: parseInt(id) },
      data: {
        descripcion,
        estado
      }
    });

    res.json({
      success: true,
      message: 'Tipo de combustible actualizado exitosamente',
      data: tipoCombustible
    });
  } catch (error) {
    console.error('Error actualizando tipo de combustible:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Tipo de combustible no encontrado'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar tipo de combustible
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.tipoCombustible.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Tipo de combustible eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando tipo de combustible:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Tipo de combustible no encontrado'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

module.exports = router;
