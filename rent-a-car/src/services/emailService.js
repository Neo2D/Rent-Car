const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Configuración para Gmail (puedes cambiar esto por tu proveedor de correo)
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'tu-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'tu-app-password'
      }
    });
  }

  async sendEmail(to, subject, html) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER || 'tu-email@gmail.com',
        to: to,
        subject: subject,
        html: html
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Correo enviado exitosamente:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Error enviando correo:', error);
      return { success: false, error: error.message };
    }
  }

  // Notificación cuando se crea una renta
  async sendRentaCreatedNotification(cliente, vehiculo, renta) {
    const subject = `Renta Confirmada - ${vehiculo.descripcion}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">🚗 Renta Confirmada - CarGo!</h2>
        
        <p>Estimado/a <strong>${cliente.nombre}</strong>,</p>
        
        <p>Su renta ha sido confirmada exitosamente. A continuación los detalles:</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e293b; margin-top: 0;">📋 Detalles de la Renta</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Vehículo:</strong> ${vehiculo.descripcion} (${vehiculo.noPlaca})</li>
            <li><strong>Fecha de Renta:</strong> ${new Date(renta.fechaRenta).toLocaleDateString('es-DO')}</li>
            <li><strong>Fecha de Devolución:</strong> ${new Date(renta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}</li>
            <li><strong>Duración:</strong> ${renta.cantidadDias} días</li>
            <li><strong>Monto por Día:</strong> $${vehiculo.montoPorDia}</li>
            <li><strong>Total:</strong> $${vehiculo.montoPorDia * renta.cantidadDias}</li>
          </ul>
        </div>
        
        <p>Por favor, mantenga este correo como comprobante de su renta.</p>
        
        <p>Si tiene alguna pregunta, no dude en contactarnos.</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 14px;">
          Este es un correo automático del Sistema CarGo! - No responda a este mensaje.
        </p>
      </div>
    `;

    return await this.sendEmail(cliente.email, subject, html);
  }

  // Notificación cuando se cancela una renta
  async sendRentaCanceledNotification(cliente, vehiculo, renta) {
    const subject = `Renta Cancelada - ${vehiculo.descripcion}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">❌ Renta Cancelada - CarGo!</h2>
        
        <p>Estimado/a <strong>${cliente.nombre}</strong>,</p>
        
        <p>Su renta ha sido cancelada. A continuación los detalles:</p>
        
        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
          <h3 style="color: #991b1b; margin-top: 0;">📋 Detalles de la Renta Cancelada</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Vehículo:</strong> ${vehiculo.descripcion} (${vehiculo.noPlaca})</li>
            <li><strong>Fecha de Renta:</strong> ${new Date(renta.fechaRenta).toLocaleDateString('es-DO')}</li>
            <li><strong>Fecha de Devolución Prevista:</strong> ${new Date(renta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}</li>
            <li><strong>Duración:</strong> ${renta.cantidadDias} días</li>
            <li><strong>Estado:</strong> <span style="color: #dc2626; font-weight: bold;">CANCELADA</span></li>
          </ul>
        </div>
        
        <p>Si tiene alguna pregunta sobre la cancelación, no dude en contactarnos.</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 14px;">
          Este es un correo automático del Sistema CarGo! - No responda a este mensaje.
        </p>
      </div>
    `;

    return await this.sendEmail(cliente.email, subject, html);
  }

  // Recordatorio 1 día antes de la devolución
  async sendRentaReminderNotification(cliente, vehiculo, renta) {
    const subject = `Recordatorio: Devolución de Vehículo - ${vehiculo.descripcion}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f59e0b;">⏰ Recordatorio de Devolución - CarGo!</h2>
        
        <p>Estimado/a <strong>${cliente.nombre}</strong>,</p>
        
        <p>Le recordamos que <strong>mañana</strong> vence el plazo para devolver su vehículo rentado.</p>
        
        <div style="background-color: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h3 style="color: #92400e; margin-top: 0;">📋 Detalles de la Renta</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Vehículo:</strong> ${vehiculo.descripcion} (${vehiculo.noPlaca})</li>
            <li><strong>Fecha de Devolución:</strong> <span style="color: #f59e0b; font-weight: bold;">${new Date(renta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}</span></li>
            <li><strong>Días de Renta:</strong> ${renta.cantidadDias} días</li>
          </ul>
        </div>
        
        <p><strong>Importante:</strong> Por favor asegúrese de devolver el vehículo en la fecha indicada para evitar cargos adicionales.</p>
        
        <p>Si necesita extender su renta, contacte con nosotros lo antes posible.</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 14px;">
          Este es un correo automático del Sistema CarGo! - No responda a este mensaje.
        </p>
      </div>
    `;

    return await this.sendEmail(cliente.email, subject, html);
  }

  // Notificación cuando se devuelve un vehículo
  async sendRentaReturnedNotification(cliente, vehiculo, renta) {
    const subject = `Devolución Completada - ${vehiculo.descripcion}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">✅ Devolución Completada - CarGo!</h2>
        
        <p>Estimado/a <strong>${cliente.nombre}</strong>,</p>
        
        <p>Su devolución ha sido procesada exitosamente. ¡Gracias por utilizar nuestros servicios!</p>
        
        <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #059669;">
          <h3 style="color: #047857; margin-top: 0;">📋 Detalles de la Devolución</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Vehículo:</strong> ${vehiculo.descripcion} (${vehiculo.noPlaca})</li>
            <li><strong>Fecha de Devolución:</strong> ${new Date(renta.fechaDevolucion).toLocaleDateString('es-DO')}</li>
            <li><strong>Fecha de Devolución Prevista:</strong> ${new Date(renta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}</li>
            <li><strong>Estado:</strong> <span style="color: #059669; font-weight: bold;">DEVUELTO</span></li>
          </ul>
        </div>
        
        <p>Esperamos haber brindado un excelente servicio y esperamos volver a atenderle pronto.</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 14px;">
          Este es un correo automático del Sistema CarGo! - No responda a este mensaje.
        </p>
      </div>
    `;

    return await this.sendEmail(cliente.email, subject, html);
  }

  // Notificación de retraso en devolución (cada 7 días)
  async sendRentaOverdueNotification(cliente, vehiculo, renta, diasRetraso) {
    const subject = `RETRASO EN DEVOLUCIÓN - ${vehiculo.descripcion}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">⚠️ RETRASO EN DEVOLUCIÓN - CarGo!</h2>
        
        <p>Estimado/a <strong>${cliente.nombre}</strong>,</p>
        
        <p><strong>ATENCIÓN:</strong> Su vehículo rentado se encuentra en retraso de devolución.</p>
        
        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
          <h3 style="color: #991b1b; margin-top: 0;">📋 Detalles del Retraso</h3>
          <ul style="list-style: none; padding: 0;">
            <li><strong>Vehículo:</strong> ${vehiculo.descripcion} (${vehiculo.noPlaca})</li>
            <li><strong>Fecha de Devolución Prevista:</strong> ${new Date(renta.fechaDevolucionPrevista).toLocaleDateString('es-DO')}</li>
            <li><strong>Días de Retraso:</strong> <span style="color: #dc2626; font-weight: bold;">${diasRetraso} días</span></li>
            <li><strong>Monto por Día:</strong> $${vehiculo.montoPorDia}</li>
          </ul>
        </div>
        
        <div style="background-color: #fef2f2; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #dc2626; font-weight: bold; margin: 0;">
            ⚠️ IMPORTANTE: Los cargos adicionales por retraso se aplicarán según nuestras políticas.
          </p>
        </div>
        
        <p>Por favor, devuelva el vehículo inmediatamente o contacte con nosotros para discutir la situación.</p>
        
        <p><strong>Esta notificación se enviará cada 7 días hasta que el vehículo sea devuelto.</strong></p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
        <p style="color: #64748b; font-size: 14px;">
          Este es un correo automático del Sistema CarGo! - No responda a este mensaje.
        </p>
      </div>
    `;

    return await this.sendEmail(cliente.email, subject, html);
  }
}

module.exports = new EmailService();
