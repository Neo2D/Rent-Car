const { PrismaClient } = require('@prisma/client');
const emailService = require('./emailService');

const prisma = new PrismaClient();

class NotificationScheduler {
  constructor() {
    this.isRunning = false;
  }

  // Iniciar el programador de notificaciones
  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Iniciando programador de notificaciones...');
    
    // Ejecutar inmediatamente
    this.checkNotifications();
    
    // Programar verificación cada hora
    this.intervalId = setInterval(() => {
      this.checkNotifications();
    }, 60 * 60 * 1000); // 1 hora
  }

  // Detener el programador
  stop() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    console.log('⏹️ Programador de notificaciones detenido');
  }

  // Verificar y enviar notificaciones pendientes
  async checkNotifications() {
    try {
      console.log('🔍 Verificando notificaciones pendientes...');
      
      await this.checkReminderNotifications();
      await this.checkOverdueNotifications();
      
      console.log('✅ Verificación de notificaciones completada');
    } catch (error) {
      console.error('❌ Error en verificación de notificaciones:', error);
    }
  }

  // Verificar recordatorios (1 día antes de la devolución)
  async checkReminderNotifications() {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);

      const rentas = await prisma.renta.findMany({
        where: {
          estado: 'ACTIVA',
          fechaDevolucionPrevista: {
            gte: tomorrow,
            lt: dayAfter
          }
        },
        include: {
          cliente: true,
          vehiculo: true
        }
      });

      console.log(`📧 Encontradas ${rentas.length} rentas para recordatorio`);

      for (const renta of rentas) {
        if (renta.cliente.email) {
          await emailService.sendRentaReminderNotification(
            renta.cliente, 
            renta.vehiculo, 
            renta
          );
          console.log(`📧 Recordatorio enviado a ${renta.cliente.email}`);
        }
      }
    } catch (error) {
      console.error('❌ Error verificando recordatorios:', error);
    }
  }

  // Verificar notificaciones de retraso (cada 7 días después de la fecha de devolución)
  async checkOverdueNotifications() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const rentas = await prisma.renta.findMany({
        where: {
          estado: 'ACTIVA',
          fechaDevolucionPrevista: {
            lt: today // Fecha de devolución ya pasó
          }
        },
        include: {
          cliente: true,
          vehiculo: true
        }
      });

      console.log(`⚠️ Encontradas ${rentas.length} rentas en retraso`);

      for (const renta of rentas) {
        if (renta.cliente.email) {
          const diasRetraso = this.calculateDaysOverdue(renta.fechaDevolucionPrevista, today);
          
          // Solo enviar cada 7 días
          if (diasRetraso % 7 === 1 || diasRetraso === 1) {
            await emailService.sendRentaOverdueNotification(
              renta.cliente, 
              renta.vehiculo, 
              renta,
              diasRetraso
            );
            console.log(`⚠️ Notificación de retraso enviada a ${renta.cliente.email} (${diasRetraso} días)`);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error verificando notificaciones de retraso:', error);
    }
  }

  // Calcular días de retraso
  calculateDaysOverdue(fechaDevolucionPrevista, fechaActual) {
    const fechaPrevista = new Date(fechaDevolucionPrevista);
    fechaPrevista.setHours(0, 0, 0, 0);
    
    const diferencia = fechaActual.getTime() - fechaPrevista.getTime();
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  }

  // Método para ejecutar manualmente las verificaciones (útil para testing)
  async runManualCheck() {
    console.log('🔧 Ejecutando verificación manual de notificaciones...');
    await this.checkNotifications();
  }
}

module.exports = new NotificationScheduler();
