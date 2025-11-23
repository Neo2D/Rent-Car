const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// Obtener todos los clientes
router.get('/', verifyJWT, async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { nombre: 'asc' }
    });

    res.json({
      success: true,
      data: clientes
    });
  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Obtener cliente por ID
router.get('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const cliente = await prisma.cliente.findUnique({
      where: { id: parseInt(id) },
      include: { 
        rentas: {
          include: {
            vehiculo: true,
            empleado: true
          }
        }
      }
    });

    if (!cliente) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      data: cliente
    });
  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Crear nuevo cliente
router.post('/', verifyJWT, async (req, res) => {
  try {
    const { 
      nombre, 
      cedula, 
      email,
      noTarjetaCR,
      cvv,
      limiteCrediticio, 
      limiteCredito,
      tipoPersona, 
      estado 
    } = req.body;

    // Usar limiteCrediticio o limiteCredito (compatibilidad)
    const limite = limiteCrediticio || limiteCredito;

    if (!nombre || !cedula || !email || !noTarjetaCR || !cvv || (!limite && limite !== 0) || !tipoPersona) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, cédula, correo electrónico, tarjeta de crédito, CVV, límite crediticio y tipo de persona son obligatorios'
      });
    }

    const cliente = await prisma.cliente.create({
      data: {
        nombre,
        cedula,
        email,
        noTarjetaCR,
        cvv,
        limiteCredito: parseFloat(limite), // Usar el nombre correcto del schema
        tipoPersona,
        estado: estado !== undefined ? estado : true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Cliente creado exitosamente',
      data: cliente
    });
  } catch (error) {
    console.error('Error creando cliente:', error);
    if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un cliente con esa cédula'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Actualizar cliente
router.put('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      nombre, 
      cedula, 
      email,
      noTarjetaCR,
      cvv,
      limiteCrediticio, 
      limiteCredito,
      tipoPersona, 
      estado 
    } = req.body;

    // Usar limiteCrediticio o limiteCredito (compatibilidad)
    const limite = limiteCrediticio || limiteCredito;

    const cliente = await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: {
        nombre,
        cedula,
        email,
        noTarjetaCR,
        cvv,
        limiteCredito: limite ? parseFloat(limite) : undefined, // Usar el nombre correcto del schema
        tipoPersona,
        estado
      }
    });

    res.json({
      success: true,
      message: 'Cliente actualizado exitosamente',
      data: cliente
    });
  } catch (error) {
    console.error('Error actualizando cliente:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    } else if (error.code === 'P2002') {
      res.status(400).json({
        success: false,
        message: 'Ya existe un cliente con esa cédula'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
});

// Eliminar cliente
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.cliente.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Cliente eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando cliente:', error);
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    } else if (error.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'No se puede eliminar el cliente porque tiene rentas asociadas'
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
