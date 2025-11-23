const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
// const emailService = require('../services/emailService'); // Temporalmente desactivado

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todas las rentas (endpoint público para verificar disponibilidad en catálogo)
router.get('/', async (req, res) => {
  try {
    const rentas = await prisma.renta.findMany({
      include: {
        cliente: true,
        vehiculo: {
          include: {
            marca: true,
            modelo: true
          }
        },
        empleado: true
      },
      orderBy: { fechaRenta: 'desc' }
    });

    res.json({
      success: true,
      data: rentas
    });
  } catch (error) {
    console.error('Error obteniendo rentas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener renta por ID
router.get('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const renta = await prisma.renta.findUnique({
      where: { id: parseInt(id) },
      include: {
        cliente: true,
        vehiculo: {
          include: {
            marca: true,
            modelo: true,
            tipoVehiculo: true,
            tipoCombustible: true
          }
        },
        empleado: true,
        inspecciones: true
      }
    });

    if (!renta) {
      return res.status(404).json({
        success: false,
        message: 'Renta no encontrada'
      });
    }

    res.json({
      success: true,
      data: renta
    });
  } catch (error) {
    console.error('Error obteniendo renta:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nueva renta
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { 
      noRenta, 
      fechaRenta, 
      fechaDevolucionPrevista, 
      montoPorDia, 
      cantidadDias, 
      comentario, 
      clienteId, 
      vehiculoId,
      empleadoId
    } = req.body;

    // Generar número de renta automáticamente si no se proporciona
    let numeroRenta = noRenta;
    if (!noRenta || noRenta.trim() === '') {
      numeroRenta = `RENTA-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    }

    // Validaciones más específicas
    const missingFields = [];
    if (!fechaRenta) missingFields.push('fechaRenta');
    if (!fechaDevolucionPrevista) missingFields.push('fechaDevolucionPrevista');
    if (!montoPorDia || montoPorDia <= 0) missingFields.push('montoPorDia');
    if (!cantidadDias || cantidadDias <= 0) missingFields.push('cantidadDias');
    if (!clienteId || clienteId <= 0) missingFields.push('clienteId');
    if (!vehiculoId || vehiculoId <= 0) missingFields.push('vehiculoId');
    if (!empleadoId || empleadoId <= 0) missingFields.push('empleadoId');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Los siguientes campos son obligatorios: ${missingFields.join(', ')}`,
        missingFields
      });
    }

    // Verificar que el vehículo existe
    const vehiculo = await prisma.vehiculo.findUnique({
      where: { id: parseInt(vehiculoId) }
    });

    if (!vehiculo) {
      return res.status(400).json({
        success: false,
        message: 'El vehículo no existe'
      });
    }

    // Verificar que no haya conflictos de fechas con otras rentas activas o pendientes
    const fechaRentaDate = new Date(fechaRenta);
    const fechaDevolucionPrevistaDate = new Date(fechaDevolucionPrevista);

    const rentasConflictivas = await prisma.renta.findMany({
      where: {
        vehiculoId: parseInt(vehiculoId),
        estado: {
          in: ['ACTIVA', 'PENDIENTE']
        },
        OR: [
          // Verificar solapamiento de fechas:
          // Dos rangos se solapan si el inicio de uno es antes del fin del otro
          // Y el fin de uno es después del inicio del otro
          // Usamos < en lugar de <= para permitir rentas consecutivas
          {
            AND: [
              { fechaRenta: { lt: fechaDevolucionPrevistaDate } },
              { fechaDevolucionPrevista: { gt: fechaRentaDate } }
            ]
          }
        ]
      }
    });

    if (rentasConflictivas.length > 0) {
      const primeraConflictiva = rentasConflictivas[0];
      return res.status(400).json({
        success: false,
        message: `El vehículo ya está reservado desde ${new Date(primeraConflictiva.fechaRenta).toLocaleDateString('es-DO')} hasta ${new Date(primeraConflictiva.fechaDevolucionPrevista).toLocaleDateString('es-DO')}`
      });
    }

    // Iniciar transacción
    const result = await prisma.$transaction(async (tx) => {
      // Crear inspección inicial automáticamente
      const inspeccion = await tx.inspeccion.create({
        data: {
          tieneRalladuras: false,
          cantidadCombustible: 'LLENO',
          tieneGomaRepuesto: true,
          tieneGato: true,
          tieneRoturasCristal: false,
          estadoGomaDelanteraIzq: 'BUENO',
          estadoGomaDelanteraDer: 'BUENO',
          estadoGomaTraseraIzq: 'BUENO',
          estadoGomaTraseraDer: 'BUENO',
          observaciones: 'Inspección inicial automática',
          estado: true,
          vehiculoId: parseInt(vehiculoId),
          clienteId: parseInt(clienteId),
          empleadoId: parseInt(empleadoId)
        }
      });

      // Determinar el estado de la renta basado en la fecha de inicio
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const fechaRentaNormalizada = new Date(fechaRenta);
      fechaRentaNormalizada.setHours(0, 0, 0, 0);
      
      const estadoRenta = fechaRentaNormalizada > hoy ? 'PENDIENTE' : 'ACTIVA';

      // Crear la renta
      const renta = await tx.renta.create({
        data: {
          noRenta: numeroRenta,
          fechaRenta: new Date(fechaRenta),
          fechaDevolucionPrevista: new Date(fechaDevolucionPrevista),
          montoPorDia: parseFloat(montoPorDia),
          montoTotal: parseFloat(montoPorDia) * parseInt(cantidadDias),
          cantidadDias: parseInt(cantidadDias),
          comentario: comentario || '',
          clienteId: parseInt(clienteId),
          vehiculoId: parseInt(vehiculoId),
          empleadoId: parseInt(empleadoId),
          estado: estadoRenta,
          inspeccionId: inspeccion.id
        },
        include: {
          cliente: true,
          vehiculo: {
            include: {
              marca: true,
              modelo: true
            }
          },
          empleado: true
        }
      });

      // Marcar el vehículo como no disponible solo si la renta es activa
      // Si es pendiente, el vehículo puede seguir siendo usado para rentas con otras fechas
      if (estadoRenta === 'ACTIVA') {
        await tx.vehiculo.update({
          where: { id: parseInt(vehiculoId) },
          data: { disponible: false }
        });
      }

      return renta;
    });

    // Enviar notificación por correo
    try {
      const cliente = await prisma.cliente.findUnique({
        where: { id: parseInt(clienteId) }
      });
      
      const vehiculo = await prisma.vehiculo.findUnique({
        where: { id: parseInt(vehiculoId) }
      });

      if (cliente && vehiculo && cliente.email) {
        // await emailService.sendRentaCreatedNotification(cliente, vehiculo, result); // Temporalmente desactivado
      }
    } catch (emailError) {
      console.error('Error enviando notificación de renta creada:', emailError);
      // No fallar la operación si el correo falla
    }

    res.status(201).json({
      success: true,
      message: 'Renta creada exitosamente',
      data: result
    });
  } catch (error) {
    console.error('Error creando renta:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe una renta con ese número'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Devolver vehículo
router.put('/:id/devolver', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { fechaDevolucionReal, comentarioDevolucion } = req.body;

    if (!fechaDevolucionReal) {
      return res.status(400).json({
        success: false,
        message: 'La fecha de devolución real es obligatoria'
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Obtener la renta actual para calcular retrasos
      const rentaActual = await tx.renta.findUnique({
        where: { id: parseInt(id) }
      });

      if (!rentaActual) {
        throw new Error('Renta no encontrada');
      }

      // Calcular días de retraso
      const fechaDevolucionRealDate = new Date(fechaDevolucionReal);
      const fechaDevolucionPrevistaDate = new Date(rentaActual.fechaDevolucionPrevista);
      
      // Normalizar fechas a medianoche para calcular días correctamente
      fechaDevolucionRealDate.setHours(0, 0, 0, 0);
      fechaDevolucionPrevistaDate.setHours(0, 0, 0, 0);
      
      const diffTime = fechaDevolucionRealDate - fechaDevolucionPrevistaDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const diasRetraso = diffDays > 0 ? diffDays : 0;

      // Calcular cargos por tardanza
      let montoCargoTardanza = null;
      let cargoPorDiaTardanza = null;

      if (diasRetraso > 0) {
        // Cargo por día = montoPorDia * 1.5 (50% adicional por día de retraso)
        const montoPorDiaDecimal = parseFloat(rentaActual.montoPorDia.toString());
        cargoPorDiaTardanza = montoPorDiaDecimal * 1.5;
        montoCargoTardanza = cargoPorDiaTardanza * diasRetraso;
      }

      // Actualizar la renta
      const renta = await tx.renta.update({
        where: { id: parseInt(id) },
        data: {
          fechaDevolucion: new Date(fechaDevolucionReal),
          comentario: comentarioDevolucion || '',
          estado: 'DEVUELTO',
          diasRetraso: diasRetraso,
          montoCargoTardanza: montoCargoTardanza,
          cargoPorDiaTardanza: cargoPorDiaTardanza
        },
        include: {
          cliente: true,
          vehiculo: {
            include: {
              marca: true,
              modelo: true
            }
          },
          empleado: true
        }
      });

      // Marcar el vehículo como disponible y activo
      await tx.vehiculo.update({
        where: { id: renta.vehiculoId },
        data: { 
          disponible: true,
          estado: true // También marcar el vehículo como activo
        }
      });

      return renta;
    });

    // Enviar notificación de devolución por correo
    try {
      const cliente = await prisma.cliente.findUnique({
        where: { id: result.clienteId }
      });
      
      const vehiculo = await prisma.vehiculo.findUnique({
        where: { id: result.vehiculoId }
      });

      if (cliente && vehiculo && cliente.email) {
        // await emailService.sendRentaReturnedNotification(cliente, vehiculo, result); // Temporalmente desactivado
      }
    } catch (emailError) {
      console.error('Error enviando notificación de devolución:', emailError);
      // No fallar la operación si el correo falla
    }

    const diasRetraso = result.diasRetraso || 0;
    const montoCargoTardanza = result.montoCargoTardanza ? parseFloat(result.montoCargoTardanza.toString()) : null;

    const mensaje = diasRetraso > 0 
      ? `Vehículo devuelto exitosamente. Se aplicó cargo por tardanza: ${diasRetraso} día(s) de retraso. Monto adicional: $${montoCargoTardanza?.toFixed(2) || '0.00'}`
      : 'Vehículo devuelto exitosamente';

    res.json({
      success: true,
      message: mensaje,
      data: result
    });
  } catch (error) {
    console.error('Error devolviendo vehículo:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Renta no encontrada'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar renta
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      noRenta, 
      fechaRenta, 
      fechaDevolucionPrevista,
      fechaDevolucion,
      montoPorDia, 
      cantidadDias, 
      comentario,
      estado,
      empleadoId,
      clienteId,
      vehiculoId
    } = req.body;

    // Usar transacción para actualizar renta y vehículo
    const result = await prisma.$transaction(async (tx) => {
      // Obtener la renta actual para saber el vehículo
      const rentaActual = await tx.renta.findUnique({
        where: { id: parseInt(id) }
      });

      if (!rentaActual) {
        throw new Error('Renta no encontrada');
      }

      // Actualizar la renta
      const renta = await tx.renta.update({
        where: { id: parseInt(id) },
        data: {
          noRenta,
          fechaRenta: fechaRenta ? new Date(fechaRenta) : undefined,
          fechaDevolucionPrevista: fechaDevolucionPrevista ? new Date(fechaDevolucionPrevista) : undefined,
          fechaDevolucion: fechaDevolucion ? new Date(fechaDevolucion) : undefined,
          montoPorDia: montoPorDia ? parseFloat(montoPorDia) : undefined,
          montoTotal: (montoPorDia && cantidadDias) ? parseFloat(montoPorDia) * parseInt(cantidadDias) : undefined,
          cantidadDias: cantidadDias ? parseInt(cantidadDias) : undefined,
          comentario,
          estado
        },
        include: {
          cliente: true,
          vehiculo: {
            include: {
              marca: true,
              modelo: true
            }
          },
          empleado: true
        }
      });

      // Si el estado cambió, actualizar la disponibilidad del vehículo
      if (estado && estado !== rentaActual.estado) {
        if (estado === 'DEVUELTO' || estado === 'CANCELADA') {
          // Liberar el vehículo
          await tx.vehiculo.update({
            where: { id: rentaActual.vehiculoId },
            data: { 
              disponible: true,
              estado: true // También marcar el vehículo como activo
            }
          });
        } else if (estado === 'ACTIVA') {
          // Marcar el vehículo como no disponible
          await tx.vehiculo.update({
            where: { id: rentaActual.vehiculoId },
            data: { disponible: false }
          });
        }
      }

      return renta;
    });

    // Enviar notificaciones por correo según el cambio de estado
    try {
      const cliente = await prisma.cliente.findUnique({
        where: { id: result.clienteId }
      });
      
      const vehiculo = await prisma.vehiculo.findUnique({
        where: { id: result.vehiculoId }
      });

      if (cliente && vehiculo && cliente.email) {
        if (estado === 'CANCELADA') {
          // await emailService.sendRentaCanceledNotification(cliente, vehiculo, result); // Temporalmente desactivado
        } else if (estado === 'DEVUELTO') {
          // await emailService.sendRentaReturnedNotification(cliente, vehiculo, result); // Temporalmente desactivado
        }
      }
    } catch (emailError) {
      console.error('Error enviando notificación de cambio de estado:', emailError);
      // No fallar la operación si el correo falla
    }

    res.json({
      success: true,
      message: 'Renta actualizada exitosamente',
      data: result
    });
  } catch (error) {
    console.error('Error actualizando renta:', error);
    if (error.code === 'P2025' || error.message === 'Renta no encontrada') {
      res.status(404).json({
        success: false,
        message: 'Renta no encontrada'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar renta
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await prisma.$transaction(async (tx) => {
      // Obtener información de la renta
      const renta = await tx.renta.findUnique({
        where: { id: parseInt(id) }
      });

      if (!renta) {
        throw new Error('Renta no encontrada');
      }

      // Si la renta está activa, liberar el vehículo
      if (renta.estado === 'ACTIVA') {
        await tx.vehiculo.update({
          where: { id: renta.vehiculoId },
          data: { 
            disponible: true,
            estado: true // También marcar el vehículo como activo
          }
        });
      }

      // Eliminar la inspección asociada si existe
      if (renta.inspeccionId) {
        await tx.inspeccion.delete({
          where: { id: renta.inspeccionId }
        }).catch(err => {
          console.log('No se pudo eliminar la inspección:', err.message);
          // No fallar si no se puede eliminar la inspección
        });
      }

      // Eliminar la renta
      await tx.renta.delete({
        where: { id: parseInt(id) }
      });
    });

    res.json({
      success: true,
      message: 'Renta eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando renta:', error);
    if (error.code === 'P2025' || error.message === 'Renta no encontrada') {
      res.status(404).json({
        success: false,
        message: 'Renta no encontrada'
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
