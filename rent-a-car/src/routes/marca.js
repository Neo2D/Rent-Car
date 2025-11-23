const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todas las marcas (endpoint público para catálogo)
router.get('/', async (req, res) => {
  try {
    const marcas = await prisma.marca.findMany({
      orderBy: { descripcion: 'asc' }
    });

    res.json({
      success: true,
      data: marcas
    });
  } catch (error) {
    console.error('Error obteniendo marcas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener marca por ID (endpoint público para catálogo)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const marca = await prisma.marca.findUnique({
      where: { id: parseInt(id) },
      include: { modelos: true }
    });

    if (!marca) {
      return res.status(404).json({
        success: false,
        message: 'Marca no encontrada'
      });
    }

    res.json({
      success: true,
      data: marca
    });
  } catch (error) {
    console.error('Error obteniendo marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nueva marca
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { descripcion } = req.body;

    if (!descripcion) {
      return res.status(400).json({
        success: false,
        message: 'La descripción es obligatoria'
      });
    }

    const marca = await prisma.marca.create({
      data: {
        descripcion,
        estado: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Marca creada exitosamente',
      data: marca
    });
  } catch (error) {
    console.error('Error creando marca:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe una marca con esa descripción'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar marca
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, estado } = req.body;

    const marca = await prisma.marca.update({
      where: { id: parseInt(id) },
      data: {
        descripcion,
        estado
      }
    });

    res.json({
      success: true,
      message: 'Marca actualizada exitosamente',
      data: marca
    });
  } catch (error) {
    console.error('Error actualizando marca:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Marca no encontrada'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar marca
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { force } = req.query; // Parámetro para forzar eliminación

    // Verificar si hay vehículos usando esta marca
    const vehiculosConMarca = await prisma.vehiculo.count({
      where: { marcaId: parseInt(id) }
    });

    if (vehiculosConMarca > 0 && !force) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar la marca porque hay ${vehiculosConMarca} vehículos que la usan. Use force=true para eliminar de todas formas.`,
        vehiculosCount: vehiculosConMarca
      });
    }

    // Contar modelos asociados
    const modelosCount = await prisma.modelo.count({
      where: { marcaId: parseInt(id) }
    });

    // Usar transacción para eliminar marca y modelos asociados
    await prisma.$transaction(async (tx) => {
      // Si hay vehículos y se fuerza, actualizar los vehículos
      if (vehiculosConMarca > 0 && force) {
      }
      
      // Primero eliminar todos los modelos de esta marca
      await tx.modelo.deleteMany({
        where: { marcaId: parseInt(id) }
      });
      
      // Luego eliminar la marca
      await tx.marca.delete({
        where: { id: parseInt(id) }
      });
    });

    res.json({
      success: true,
      message: `Marca eliminada exitosamente${modelosCount > 0 ? ` junto con ${modelosCount} modelos` : ''}`
    });
  } catch (error) {
    console.error('Error eliminando marca:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Marca no encontrada'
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
