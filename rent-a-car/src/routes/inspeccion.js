const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todas las inspecciones
router.get('/', verifyJWT, async (req, res) => {
  try {
    const inspecciones = await prisma.inspeccion.findMany({
      include: {
        vehiculo: {
          include: {
            marca: true,
            modelo: true
          }
        },
        cliente: true,
        empleado: true,
        rentas: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: inspecciones
    });
  } catch (error) {
    console.error('Error obteniendo inspecciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener inspección por ID
router.get('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const inspeccion = await prisma.inspeccion.findUnique({
      where: { id: parseInt(id) },
      include: {
        renta: {
          include: {
            cliente: true,
            vehiculo: {
              include: {
                marca: true,
                modelo: true
              }
            }
          }
        },
        empleado: true
      }
    });

    if (!inspeccion) {
      return res.status(404).json({
        success: false,
        message: 'Inspección no encontrada'
      });
    }

    res.json({
      success: true,
      data: inspeccion
    });
  } catch (error) {
    console.error('Error obteniendo inspección:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener inspecciones por renta
router.get('/renta/:rentaId', verifyJWT, async (req, res) => {
  try {
    const { rentaId } = req.params;
    const inspecciones = await prisma.inspeccion.findMany({
      where: { rentaId: parseInt(rentaId) },
      include: { empleado: true },
      orderBy: { createdAt: 'asc' }
    });

    res.json({
      success: true,
      data: inspecciones
    });
  } catch (error) {
    console.error('Error obteniendo inspecciones por renta:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nueva inspección
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { 
      tieneRalladuras,
      cantidadCombustible,
      tieneGomaRepuesto,
      tieneGato,
      tieneRoturasCristal,
      estadoGomaDelanteraIzq,
      estadoGomaDelanteraDer,
      estadoGomaTraseraIzq,
      estadoGomaTraseraDer,
      observaciones,
      tieneMultasActivas,
      tipoMultas,
      danosVehiculo,
      estado,
      vehiculoId,
      clienteId,
      empleadoId
    } = req.body;

    if (!vehiculoId || !clienteId || !empleadoId) {
      return res.status(400).json({
        success: false,
        message: 'Vehículo, cliente y empleado son obligatorios'
      });
    }

    const inspeccion = await prisma.inspeccion.create({
      data: {
        tieneRalladuras: tieneRalladuras || false,
        cantidadCombustible: cantidadCombustible || 'MEDIO',
        tieneGomaRepuesto: tieneGomaRepuesto || true,
        tieneGato: tieneGato || true,
        tieneRoturasCristal: tieneRoturasCristal || false,
        estadoGomaDelanteraIzq: estadoGomaDelanteraIzq || 'BUENO',
        estadoGomaDelanteraDer: estadoGomaDelanteraDer || 'BUENO',
        estadoGomaTraseraIzq: estadoGomaTraseraIzq || 'BUENO',
        estadoGomaTraseraDer: estadoGomaTraseraDer || 'BUENO',
        observaciones: observaciones || '',
        tieneMultasActivas: tieneMultasActivas || false,
        tipoMultas: tipoMultas || null,
        danosVehiculo: danosVehiculo || null,
        estado: estado !== undefined ? estado : true,
        vehiculoId: parseInt(vehiculoId),
        clienteId: parseInt(clienteId),
        empleadoId: parseInt(empleadoId)
      },
      include: {
        vehiculo: {
          include: {
            marca: true,
            modelo: true
          }
        },
        cliente: true,
        empleado: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Inspección creada exitosamente',
      data: inspeccion
    });
  } catch (error) {
    console.error('Error creando inspección:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Actualizar inspección
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      tieneRalladuras,
      cantidadCombustible,
      tieneGomaRepuesto,
      tieneGato,
      tieneRoturasCristal,
      estadoGomaDelanteraIzq,
      estadoGomaDelanteraDer,
      estadoGomaTraseraIzq,
      estadoGomaTraseraDer,
      observaciones,
      tieneMultasActivas,
      tipoMultas,
      danosVehiculo,
      estado,
      vehiculoId,
      clienteId,
      empleadoId
    } = req.body;

    const inspeccion = await prisma.inspeccion.update({
      where: { id: parseInt(id) },
      data: {
        tieneRalladuras,
        cantidadCombustible,
        tieneGomaRepuesto,
        tieneGato,
        tieneRoturasCristal,
        estadoGomaDelanteraIzq,
        estadoGomaDelanteraDer,
        estadoGomaTraseraIzq,
        estadoGomaTraseraDer,
        observaciones,
        tieneMultasActivas,
        tipoMultas,
        danosVehiculo,
        estado,
        vehiculoId: vehiculoId ? parseInt(vehiculoId) : undefined,
        clienteId: clienteId ? parseInt(clienteId) : undefined,
        empleadoId: empleadoId ? parseInt(empleadoId) : undefined
      },
      include: {
        vehiculo: {
          include: {
            marca: true,
            modelo: true
          }
        },
        cliente: true,
        empleado: true
      }
    });

    res.json({
      success: true,
      message: 'Inspección actualizada exitosamente',
      data: inspeccion
    });
  } catch (error) {
    console.error('Error actualizando inspección:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Inspección no encontrada'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar inspección
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si la inspección existe
    const inspeccion = await prisma.inspeccion.findUnique({
      where: { id: parseInt(id) },
      include: {
        rentas: true
      }
    });

    if (!inspeccion) {
      return res.status(404).json({
        success: false,
        message: 'Inspección no encontrada'
      });
    }

    // Verificar si la inspección tiene rentas activas asociadas
    const rentasActivas = inspeccion.rentas.filter(renta => renta.estado === 'ACTIVA');
    if (rentasActivas.length > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar la inspección porque tiene ${rentasActivas.length} renta(s) activa(s) asociada(s). Primero debe devolver o cancelar las rentas activas.`
      });
    }

    // Si hay rentas (devueltas o canceladas), primero desvincularlas estableciendo inspeccionId en null
    if (inspeccion.rentas && inspeccion.rentas.length > 0) {
      // Usar una transacción para desvincular las rentas de la inspección
      await prisma.$transaction(async (tx) => {
        // Actualizar todas las rentas para desvincularlas de esta inspección
        await tx.renta.updateMany({
          where: {
            inspeccionId: parseInt(id)
          },
          data: {
            inspeccionId: null
          }
        });

        // Ahora eliminar la inspección
        await tx.inspeccion.delete({
          where: { id: parseInt(id) }
        });
      });
    } else {
      // Si no hay rentas, eliminar directamente
      await prisma.inspeccion.delete({
        where: { id: parseInt(id) }
      });
    }

    res.json({
      success: true,
      message: 'Inspección eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando inspección:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Inspección no encontrada'
      });
    } else if (error.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar la inspección porque tiene rentas asociadas. Primero debe eliminar o modificar las rentas relacionadas.'
      });
    } else {
      res.status(500).json({
        success: false,
        message: `Error interno del servidor: ${error.message}`
      });
    }
  }
});

module.exports = router;
