const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los vehículos (endpoint público para catálogo)
router.get('/', async (req, res) => {
  try {
    const vehiculos = await prisma.vehiculo.findMany({
      include: {
        tipoVehiculo: true,
        marca: true,
        modelo: true,
        tipoCombustible: true
      },
      orderBy: { descripcion: 'asc' }
    });

    res.json({
      success: true,
      data: vehiculos
    });
  } catch (error) {
    console.error('Error obteniendo vehículos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener vehículo por ID (endpoint público para catálogo)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const vehiculo = await prisma.vehiculo.findUnique({
      where: { id: parseInt(id) },
      include: {
        tipoVehiculo: true,
        marca: true,
        modelo: true,
        tipoCombustible: true,
        rentas: {
          include: { cliente: true }
        }
      }
    });

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    res.json({
      success: true,
      data: vehiculo
    });
  } catch (error) {
    console.error('Error obteniendo vehículo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo vehículo
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { 
      descripcion, 
      noChasis, 
      noMotor, 
      noPlaca,
      montoPorDia,
      imagenUrl,
      tipoVehiculoId, 
      marcaId, 
      modeloId, 
      tipoCombustibleId 
    } = req.body;

    if (!descripcion || !noChasis || !noMotor || !noPlaca || !tipoVehiculoId || !marcaId || !modeloId || !tipoCombustibleId) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    const vehiculo = await prisma.vehiculo.create({
      data: {
        descripcion,
        noChasis,
        noMotor,
        noPlaca,
        montoPorDia: parseFloat(montoPorDia) || 0,
        imagenUrl: imagenUrl || null,
        tipoVehiculoId: parseInt(tipoVehiculoId),
        marcaId: parseInt(marcaId),
        modeloId: parseInt(modeloId),
        tipoCombustibleId: parseInt(tipoCombustibleId),
        estado: true,
        disponible: true
      },
      include: {
        tipoVehiculo: true,
        marca: true,
        modelo: true,
        tipoCombustible: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Vehículo creado exitosamente',
      data: vehiculo
    });
  } catch (error) {
    console.error('Error creando vehículo:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un vehículo con ese número de chasis, motor o placa'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar vehículo
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      descripcion, 
      noChasis, 
      noMotor, 
      noPlaca,
      montoPorDia,
      imagenUrl,
      tipoVehiculoId, 
      marcaId, 
      modeloId, 
      tipoCombustibleId,
      estado,
      disponible
    } = req.body;

    const vehiculo = await prisma.vehiculo.update({
      where: { id: parseInt(id) },
      data: {
        descripcion,
        noChasis,
        noMotor,
        noPlaca,
        montoPorDia: montoPorDia !== undefined ? parseFloat(montoPorDia) : undefined,
        imagenUrl: imagenUrl !== undefined ? imagenUrl : undefined,
        tipoVehiculoId: tipoVehiculoId ? parseInt(tipoVehiculoId) : undefined,
        marcaId: marcaId ? parseInt(marcaId) : undefined,
        modeloId: modeloId ? parseInt(modeloId) : undefined,
        tipoCombustibleId: tipoCombustibleId ? parseInt(tipoCombustibleId) : undefined,
        estado,
        disponible
      },
      include: {
        tipoVehiculo: true,
        marca: true,
        modelo: true,
        tipoCombustible: true
      }
    });

    res.json({
      success: true,
      message: 'Vehículo actualizado exitosamente',
      data: vehiculo
    });
  } catch (error) {
    console.error('Error actualizando vehículo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar vehículo
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el vehículo existe y obtener todas sus relaciones
    const vehiculo = await prisma.vehiculo.findUnique({
      where: { id: parseInt(id) },
      include: {
        rentas: true,
        inspecciones: true
      }
    });

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    }

    // Verificar si tiene rentas activas
    const rentasActivas = vehiculo.rentas.filter(r => r.estado === 'ACTIVA');
    if (rentasActivas.length > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar el vehículo porque tiene ${rentasActivas.length} renta(s) activa(s). Primero debe devolver o cancelar las rentas activas.`
      });
    }

    // Eliminar el vehículo y sus relaciones en una transacción
    await prisma.$transaction(async (tx) => {
      // 1. Desvincular todas las rentas devueltas/canceladas del vehículo
      if (vehiculo.rentas && vehiculo.rentas.length > 0) {
        await tx.renta.deleteMany({
          where: {
            vehiculoId: parseInt(id),
            estado: {
              in: ['DEVUELTO', 'CANCELADA']
            }
          }
        });
      }

      // 2. Eliminar todas las inspecciones del vehículo
      if (vehiculo.inspecciones && vehiculo.inspecciones.length > 0) {
        // Primero desvincular las rentas de las inspecciones
        await tx.renta.updateMany({
          where: {
            vehiculoId: parseInt(id)
          },
          data: {
            inspeccionId: null
          }
        });

        // Luego eliminar las inspecciones
        await tx.inspeccion.deleteMany({
          where: {
            vehiculoId: parseInt(id)
          }
        });
      }

      // 3. Finalmente eliminar el vehículo
      await tx.vehiculo.delete({
        where: { id: parseInt(id) }
      });
    });

    res.json({
      success: true,
      message: 'Vehículo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando vehículo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado'
      });
    } else if (error.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar el vehículo porque tiene datos relacionados'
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
