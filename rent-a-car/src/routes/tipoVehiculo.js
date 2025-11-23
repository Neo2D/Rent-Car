const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los tipos de vehículo (endpoint público para catálogo)
router.get('/', async (req, res) => {
  try {
    const tiposVehiculo = await prisma.tipoVehiculo.findMany({
      orderBy: { descripcion: 'asc' }
    });

    res.json({
      success: true,
      data: tiposVehiculo
    });
  } catch (error) {
    console.error('Error obteniendo tipos de vehículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener tipo de vehículo por ID (endpoint público para catálogo)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tipoVehiculo = await prisma.tipoVehiculo.findUnique({
      where: { id: parseInt(id) }
    });

    if (!tipoVehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Tipo de vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      data: tipoVehiculo
    });
  } catch (error) {
    console.error('Error obteniendo tipo de vehículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo tipo de vehículo
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { descripcion } = req.body;

    if (!descripcion) {
      return res.status(400).json({
        success: false,
        message: 'La descripción es obligatoria'
      });
    }

    const tipoVehiculo = await prisma.tipoVehiculo.create({
      data: {
        descripcion,
        estado: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Tipo de vehículo creado exitosamente',
      data: tipoVehiculo
    });
  } catch (error) {
    console.error('Error creando tipo de vehículo:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un tipo de vehículo con esa descripción'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar tipo de vehículo
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, estado } = req.body;

    const tipoVehiculo = await prisma.tipoVehiculo.update({
      where: { id: parseInt(id) },
      data: {
        descripcion,
        estado
      }
    });

    res.json({
      success: true,
      message: 'Tipo de vehículo actualizado exitosamente',
      data: tipoVehiculo
    });
  } catch (error) {
    console.error('Error actualizando tipo de vehículo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Tipo de vehículo no encontrado'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar tipo de vehículo
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si hay vehículos usando este tipo
    const vehiculosConTipo = await prisma.vehiculo.count({
      where: { tipoVehiculoId: parseInt(id) }
    });

    if (vehiculosConTipo > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar el tipo de vehículo porque hay ${vehiculosConTipo} vehículos que lo usan`
      });
    }

    await prisma.tipoVehiculo.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Tipo de vehículo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando tipo de vehículo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Tipo de vehículo no encontrado'
      });
    } else if (error.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar el tipo de vehículo porque está siendo utilizado por otros registros'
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
