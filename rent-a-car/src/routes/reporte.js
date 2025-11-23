const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Dashboard con estadísticas generales
router.get('/dashboard', verifyJWT, async (req, res) => {
  try {
    // Obtener estadísticas usando el esquema correcto
    const totalVehiculos = await prisma.vehiculo.count({ where: { estado: true } });
    const vehiculosDisponibles = await prisma.vehiculo.count({ 
      where: { estado: true, disponible: true } 
    });
    const totalClientes = await prisma.cliente.count({ where: { estado: true } });
    const totalEmpleados = await prisma.empleado.count({ where: { estado: true } });
    const totalRentas = await prisma.renta.count();
    
    // Rentas activas usando el campo 'estado' con valor 'ACTIVA'
    const rentasActivas = await prisma.renta.count({ 
      where: { estado: 'ACTIVA' } 
    });

    // Ingresos del mes actual
    const fechaInicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const fechaFinMes = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);
    
    const ingresosMes = await prisma.renta.aggregate({
      _sum: { montoPorDia: true },
      where: {
        fechaRenta: {
          gte: fechaInicioMes,
          lt: fechaFinMes
        }
      }
    });

    const dashboard = {
      totalVehiculos,
      vehiculosDisponibles,
      vehiculosEnRenta: totalVehiculos - vehiculosDisponibles,
      totalClientes,
      totalEmpleados,
      rentasActivas,
      totalRentas,
      ingresosMes: ingresosMes._sum.montoPorDia || 0,
      rentasPorMes: []
    };

    res.json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    console.error('Error obteniendo dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Reporte de disponibilidad de vehículos
router.get('/vehiculos/disponibilidad', verifyJWT, async (req, res) => {
  try {
    const vehiculos = await prisma.vehiculo.findMany({
      include: {
        marca: true,
        modelo: true,
        tipoVehiculo: true,
        rentas: {
          where: { devuelto: false },
          include: { cliente: true }
        }
      },
      orderBy: { descripcion: 'asc' }
    });

    const reporte = vehiculos.map(vehiculo => ({
      ...vehiculo,
      rentaActiva: vehiculo.rentas.length > 0 ? vehiculo.rentas[0] : null
    }));

    res.json({
      success: true,
      data: reporte
    });
  } catch (error) {
    console.error('Error obteniendo reporte de disponibilidad:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Reporte de rentas por período
router.get('/rentas/periodo', verifyJWT, async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;

    if (!fechaInicio || !fechaFin) {
      return res.status(400).json({
        success: false,
        message: 'Fecha de inicio y fin son obligatorias'
      });
    }

    const rentas = await prisma.renta.findMany({
      where: {
        fechaRenta: {
          gte: new Date(fechaInicio),
          lte: new Date(fechaFin)
        },
        estado: true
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
      },
      orderBy: { fechaRenta: 'desc' }
    });

    const resumen = {
      totalRentas: rentas.length,
      totalIngresos: rentas.reduce((sum, renta) => sum + (renta.montoDia * renta.cantidadDias), 0),
      rentasDevueltas: rentas.filter(r => r.devuelto).length,
      rentasPendientes: rentas.filter(r => !r.devuelto).length
    };

    res.json({
      success: true,
      data: {
        rentas,
        resumen
      }
    });
  } catch (error) {
    console.error('Error obteniendo reporte de rentas por período:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Ranking de clientes por cantidad de rentas
router.get('/clientes/ranking', verifyJWT, async (req, res) => {
  try {
    const ranking = await prisma.cliente.findMany({
      include: {
        _count: {
          select: { rentas: true }
        },
        rentas: {
          select: {
            montoDia: true,
            cantidadDias: true
          }
        }
      },
      orderBy: {
        rentas: {
          _count: 'desc'
        }
      },
      take: 20
    });

    const rankingConTotal = ranking.map(cliente => ({
      ...cliente,
      totalRentas: cliente._count.rentas,
      totalGastado: cliente.rentas.reduce((sum, renta) => sum + (renta.montoDia * renta.cantidadDias), 0)
    }));

    res.json({
      success: true,
      data: rankingConTotal
    });
  } catch (error) {
    console.error('Error obteniendo ranking de clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Reporte de comisiones por empleado
router.get('/empleados/comisiones', verifyJWT, async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;

    if (!fechaInicio || !fechaFin) {
      return res.status(400).json({
        success: false,
        message: 'Fecha de inicio y fin son obligatorias'
      });
    }

    const empleados = await prisma.empleado.findMany({
      where: { estado: true },
      include: {
        rentas: {
          where: {
            fechaRenta: {
              gte: new Date(fechaInicio),
              lte: new Date(fechaFin)
            },
            estado: true
          }
        }
      }
    });

    const reporteComisiones = empleados.map(empleado => {
      const totalVentas = empleado.rentas.reduce((sum, renta) => sum + (renta.montoDia * renta.cantidadDias), 0);
      const comision = totalVentas * (empleado.porcientoComision / 100);

      return {
        ...empleado,
        totalRentas: empleado.rentas.length,
        totalVentas,
        comision
      };
    });

    res.json({
      success: true,
      data: reporteComisiones
    });
  } catch (error) {
    console.error('Error obteniendo reporte de comisiones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Vehículos más rentados
router.get('/vehiculos/mas-rentados', verifyJWT, async (req, res) => {
  try {
    const vehiculos = await prisma.vehiculo.findMany({
      include: {
        marca: true,
        modelo: true,
        tipoVehiculo: true,
        _count: {
          select: { rentas: true }
        },
        rentas: {
          select: {
            montoDia: true,
            cantidadDias: true
          }
        }
      },
      orderBy: {
        rentas: {
          _count: 'desc'
        }
      },
      take: 20
    });

    const vehiculosConTotal = vehiculos.map(vehiculo => ({
      ...vehiculo,
      totalRentas: vehiculo._count.rentas,
      totalIngresos: vehiculo.rentas.reduce((sum, renta) => sum + (renta.montoDia * renta.cantidadDias), 0)
    }));

    res.json({
      success: true,
      data: vehiculosConTotal
    });
  } catch (error) {
    console.error('Error obteniendo vehículos más rentados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
