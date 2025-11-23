const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * POST /api/payments/process
 * Procesa el pago y crea el cliente y la renta
 */
router.post('/process', async (req, res) => {
  try {
    const { cliente, renta, pago } = req.body;

    // Validar datos requeridos
    if (!cliente || !renta || !pago) {
      return res.status(400).json({
        success: false,
        message: 'Faltan datos requeridos (cliente, renta, pago)'
      });
    }

    console.log('💳 Procesando pago completo...', {
      cliente: cliente.nombre,
      vehiculoId: renta.vehiculoId,
      total: pago.total
    });

    // Procesar en transacción
    const result = await prisma.$transaction(async (tx) => {
      // Buscar si el cliente ya existe por cédula o email
      let clienteExistente = await tx.cliente.findFirst({
        where: {
          OR: [
            { cedula: cliente.cedula },
            { email: cliente.email }
          ]
        }
      });

      let clienteFinal;
      
      if (clienteExistente) {
        // Actualizar cliente existente
        clienteFinal = await tx.cliente.update({
          where: { id: clienteExistente.id },
          data: {
            nombre: cliente.nombre,
            email: cliente.email,
            telefono: cliente.telefono || null,
            limiteCredito: cliente.limiteCredito || 0,
            tipoPersona: cliente.tipoPersona || 'FISICA',
            noTarjetaCR: cliente.noTarjetaCR || null,
            cvv: cliente.cvv || null
          }
        });
        console.log('✅ Cliente actualizado:', clienteFinal.id);
      } else {
        // Crear nuevo cliente
        clienteFinal = await tx.cliente.create({
          data: {
            nombre: cliente.nombre,
            cedula: cliente.cedula,
            email: cliente.email,
            telefono: cliente.telefono || null,
            limiteCredito: cliente.limiteCredito || 0,
            tipoPersona: cliente.tipoPersona || 'FISICA',
            noTarjetaCR: cliente.noTarjetaCR || null,
            cvv: cliente.cvv || null,
            estado: true
          }
        });
        console.log('✅ Cliente creado:', clienteFinal.id);
      }

      // Obtener el primer empleado activo del sistema (o crear uno por defecto si no existe)
      let empleado = await tx.empleado.findFirst({
        where: { estado: true }
      });

      if (!empleado) {
        // Crear empleado por defecto para rentas web
        empleado = await tx.empleado.create({
          data: {
            nombre: 'Sistema Web',
            cedula: '00000000000',
            fechaIngreso: new Date(),
            tandaLabor: 'MATUTINA',
            porcientoComision: 0,
            estado: true
          }
        });
        console.log('✅ Empleado por defecto creado:', empleado.id);
      }

      // Verificar que el vehículo existe y está disponible
      const vehiculo = await tx.vehiculo.findUnique({
        where: { id: renta.vehiculoId }
      });

      if (!vehiculo) {
        throw new Error('El vehículo no existe');
      }

      // Usar el montoPorDia del vehículo
      if (!vehiculo.montoPorDia || parseFloat(vehiculo.montoPorDia.toString()) <= 0) {
        throw new Error('El vehículo no tiene un monto por día configurado');
      }
      
      const montoPorDia = parseFloat(vehiculo.montoPorDia.toString());

      // Verificar conflictos de fechas
      const fechaRentaDate = new Date(renta.fechaRenta);
      const fechaDevolucionPrevistaDate = new Date(renta.fechaDevolucionPrevista);

      const rentasConflictivas = await tx.renta.findMany({
        where: {
          vehiculoId: renta.vehiculoId,
          estado: {
            in: ['ACTIVA', 'PENDIENTE']
          },
          OR: [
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
        throw new Error('El vehículo no está disponible en las fechas seleccionadas');
      }

      // Generar número de renta
      const numeroRenta = `WEB-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // Determinar estado de la renta
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const fechaRentaNormalizada = new Date(fechaRentaDate);
      fechaRentaNormalizada.setHours(0, 0, 0, 0);

      const estadoRenta = fechaRentaNormalizada <= hoy ? 'ACTIVA' : 'PENDIENTE';

      // Calcular monto total
      const montoTotal = montoPorDia * renta.cantidadDias;

      // Crear inspección inicial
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
          observaciones: 'Inspección inicial automática - Reserva web',
          estado: true,
          vehiculoId: renta.vehiculoId,
          clienteId: clienteFinal.id,
          empleadoId: empleado.id
        }
      });

      // Crear la renta
      const rentaCreada = await tx.renta.create({
        data: {
          noRenta: numeroRenta,
          fechaRenta: fechaRentaDate,
          fechaDevolucionPrevista: fechaDevolucionPrevistaDate,
          montoPorDia: montoPorDia,
          cantidadDias: renta.cantidadDias,
          montoTotal: montoTotal,
          comentario: renta.comentario || null,
          estado: estadoRenta,
          clienteId: clienteFinal.id,
          vehiculoId: renta.vehiculoId,
          empleadoId: empleado.id,
          inspeccionId: inspeccion.id
        },
        include: {
          cliente: true,
          vehiculo: {
            include: {
              marca: true,
              modelo: true
            }
          }
        }
      });

      // Si la renta es activa, marcar el vehículo como no disponible
      if (estadoRenta === 'ACTIVA') {
        await tx.vehiculo.update({
          where: { id: renta.vehiculoId },
          data: { 
            disponible: false,
            estado: true
          }
        });
      }

      console.log('✅ Renta creada:', rentaCreada.id);

      return {
        cliente: clienteFinal,
        renta: rentaCreada
      };
    });

    res.json({
      success: true,
      message: 'Pago procesado exitosamente. Cliente y renta creados.',
      data: result
    });

  } catch (error) {
    console.error('Error procesando pago:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al procesar el pago',
      details: error.message
    });
  }
});

/**
 * POST /api/payments/confirmation
 * Envía un email de confirmación al cliente después del pago
 */
router.post('/confirmation', async (req, res) => {
  try {
    const { 
      email, 
      vehiculoNombre, 
      total, 
      pickup, 
      returnDate, 
      days, 
      phone,
      cardLast4 
    } = req.body;

    // Validar datos requeridos
    if (!email || !vehiculoNombre || !total) {
      return res.status(400).json({ 
        error: 'Faltan datos requeridos' 
      });
    }

    console.log('📧 Email de confirmación solicitado:', {
      email,
      vehiculoNombre,
      total,
      pickup,
      returnDate,
      days
    });

    // Configurar el transporter de nodemailer
    // Si hay configuración de Gmail, usarla; sino, usar Ethereal (emails de prueba)
    let transporter;
    
    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      // Usar Gmail configurado
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      });
      console.log('📧 Usando Gmail para enviar email');
    } else {
      // Usar cuenta de prueba Ethereal
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('📧 Usando Ethereal (cuenta de prueba) para enviar email');
      console.log('📧 Ver email en: https://ethereal.email/messages');
    }

    const pickupDate = new Date(pickup).toLocaleDateString('es-DO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const returnDateFormatted = new Date(returnDate).toLocaleDateString('es-DO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@cargo.com.do',
      to: email,
      subject: '✅ Confirmación de Reserva - CarGo! Rent a Car',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .card { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #2563eb; }
            .success-icon { font-size: 48px; margin-bottom: 10px; }
            .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .label { font-weight: bold; color: #6b7280; }
            .value { color: #111827; }
            .total { font-size: 24px; font-weight: bold; color: #2563eb; text-align: right; margin-top: 20px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="success-icon">✅</div>
              <h1>¡Reserva Confirmada!</h1>
              <p>Gracias por elegir CarGo!</p>
            </div>
            
            <div class="content">
              <div class="card">
                <h2 style="color: #2563eb; margin-top: 0;">Detalles de tu Reserva</h2>
                
                <div class="info-row">
                  <span class="label">🚗 Vehículo:</span>
                  <span class="value">${vehiculoNombre}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">📅 Fecha de Recogida:</span>
                  <span class="value">${pickupDate}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">📅 Fecha de Devolución:</span>
                  <span class="value">${returnDateFormatted}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">⏱️ Duración:</span>
                  <span class="value">${days} ${parseInt(days) === 1 ? 'día' : 'días'}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">📞 Teléfono:</span>
                  <span class="value">${phone}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">💳 Método de Pago:</span>
                  <span class="value">Tarjeta terminada en ${cardLast4}</span>
                </div>
                
                <div class="total">
                  Total Pagado: $${parseFloat(total).toLocaleString()}
                </div>
              </div>
              
              <div class="card" style="border-left-color: #10b981;">
                <h3 style="color: #10b981; margin-top: 0;">📍 Información Importante</h3>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>Presenta tu identificación y esta confirmación al recoger el vehículo</li>
                  <li>El vehículo estará disponible a partir de las 9:00 AM</li>
                  <li>La devolución debe realizarse antes de las 6:00 PM</li>
                  <li>Recuerda revisar el vehículo antes de salir de nuestras instalaciones</li>
                </ul>
              </div>
              
              <div style="text-align: center;">
                <p>¿Necesitas ayuda? Contáctanos:</p>
                <p>📞 (809) 123-4567 | 📧 info@cargo.com.do</p>
              </div>
            </div>
            
            <div class="footer">
              <p><strong>CarGo! Rent a Car</strong></p>
              <p>Santo Domingo, República Dominicana</p>
              <p>© ${new Date().getFullYear()} CarGo! - Todos los derechos reservados</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    // Enviar el email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email enviado exitosamente:', info.messageId);
    
    // Si se usó Ethereal, mostrar el link para ver el email
    if (info.messageId && !process.env.EMAIL_USER) {
      console.log('📧 Ver email de prueba en:', nodemailer.getTestMessageUrl(info));
    }

    res.json({ 
      success: true, 
      message: 'Email de confirmación enviado exitosamente',
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info),
      data: {
        email,
        vehiculoNombre,
        total
      }
    });

  } catch (error) {
    console.error('Error en confirmación de pago:', error);
    res.status(500).json({ 
      error: 'Error al procesar la confirmación',
      details: error.message 
    });
  }
});

module.exports = router;

