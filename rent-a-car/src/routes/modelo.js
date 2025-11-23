const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los modelos (endpoint público para catálogo)
router.get('/', async (req, res) => {
  try {
    const modelos = await prisma.modelo.findMany({
      include: { marca: true },
      orderBy: { descripcion: 'asc' }
    });

    res.json({
      success: true,
      data: modelos
    });
  } catch (error) {
    console.error('Error obteniendo modelos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener modelo por ID (endpoint público para catálogo)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const modelo = await prisma.modelo.findUnique({
      where: { id: parseInt(id) },
      include: { marca: true }
    });

    if (!modelo) {
      return res.status(404).json({
        success: false,
        message: 'Modelo no encontrado'
      });
    }

    res.json({
      success: true,
      data: modelo
    });
  } catch (error) {
    console.error('Error obteniendo modelo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo modelo
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { descripcion, marcaId } = req.body;

    if (!descripcion || !marcaId) {
      return res.status(400).json({
        success: false,
        message: 'La descripción y marca son obligatorias'
      });
    }

    const modelo = await prisma.modelo.create({
      data: {
        descripcion,
        marcaId: parseInt(marcaId),
        estado: true
      },
      include: { marca: true }
    });

    res.status(201).json({
      success: true,
      message: 'Modelo creado exitosamente',
      data: modelo
    });
  } catch (error) {
    console.error('Error creando modelo:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un modelo con esa descripción para esta marca'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar modelo
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, marcaId, estado } = req.body;

    const modelo = await prisma.modelo.update({
      where: { id: parseInt(id) },
      data: {
        descripcion,
        marcaId: marcaId ? parseInt(marcaId) : undefined,
        estado
      },
      include: { marca: true }
    });

    res.json({
      success: true,
      message: 'Modelo actualizado exitosamente',
      data: modelo
    });
  } catch (error) {
    console.error('Error actualizando modelo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Modelo no encontrado'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar modelo
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.modelo.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Modelo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando modelo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Modelo no encontrado'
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
