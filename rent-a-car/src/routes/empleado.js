const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los empleados
router.get('/', verifyJWT, async (req, res) => {
  try {
    const empleados = await prisma.empleado.findMany({
      include: { usuario: true },
      orderBy: { nombre: 'asc' }
    });

    res.json({
      success: true,
      data: empleados
    });
  } catch (error) {
    console.error('Error obteniendo empleados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener empleado por ID
router.get('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const empleado = await prisma.empleado.findUnique({
      where: { id: parseInt(id) },
      include: { 
        usuario: true,
        rentas: {
          include: {
            cliente: true,
            vehiculo: true
          }
        }
      }
    });

    if (!empleado) {
      return res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    }

    res.json({
      success: true,
      data: empleado
    });
  } catch (error) {
    console.error('Error obteniendo empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo empleado
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { 
      nombre, 
      cedula, 
      tandaLabor, 
      porcientoComision, 
      fechaIngreso, 
      estado 
    } = req.body;

    if (!nombre || !cedula || !tandaLabor || porcientoComision === undefined || !fechaIngreso) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, cédula, tanda de labor, porcentaje de comisión y fecha de ingreso son obligatorios'
      });
    }

    const empleado = await prisma.empleado.create({
      data: {
        nombre,
        cedula,
        tandaLabor,
        porcientoComision: parseFloat(porcientoComision),
        fechaIngreso: new Date(fechaIngreso),
        estado: estado !== undefined ? estado : true
      },
      include: { usuario: true }
    });

    res.status(201).json({
      success: true,
      message: 'Empleado creado exitosamente',
      data: empleado
    });
  } catch (error) {
    console.error('Error creando empleado:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un empleado con esa cédula'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar empleado
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      nombre, 
      cedula, 
      tandaLabor, 
      porcientoComision, 
      fechaIngreso, 
      estado 
    } = req.body;

    const empleado = await prisma.empleado.update({
      where: { id: parseInt(id) },
      data: {
        nombre,
        cedula,
        tandaLabor,
        porcientoComision: porcientoComision ? parseFloat(porcientoComision) : undefined,
        fechaIngreso: fechaIngreso ? new Date(fechaIngreso) : undefined,
        estado
      },
      include: { usuario: true }
    });

    res.json({
      success: true,
      message: 'Empleado actualizado exitosamente',
      data: empleado
    });
  } catch (error) {
    console.error('Error actualizando empleado:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    } else if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un empleado con esa cédula'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar empleado
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.empleado.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Empleado eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando empleado:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    } else if (error.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar el empleado porque tiene rentas asociadas'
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
