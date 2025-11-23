const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Activa las rentas pendientes cuya fecha de inicio es hoy o anterior
 */
async function activarRentasPendientes() {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    console.log(`[Scheduler] Verificando rentas pendientes para activar (${hoy.toISOString()})...`);

    // Buscar rentas pendientes cuya fecha de inicio es hoy o anterior
    const rentasPendientes = await prisma.renta.findMany({
      where: {
        estado: 'PENDIENTE',
        fechaRenta: {
          lte: hoy
        }
      },
      include: {
        vehiculo: true
      }
    });

    if (rentasPendientes.length === 0) {
      console.log('[Scheduler] No hay rentas pendientes para activar');
      return;
    }

    console.log(`[Scheduler] Encontradas ${rentasPendientes.length} rentas pendientes para activar`);

    // Activar cada renta en una transacción
    for (const renta of rentasPendientes) {
      try {
        await prisma.$transaction(async (tx) => {
          // Actualizar el estado de la renta a ACTIVA
          await tx.renta.update({
            where: { id: renta.id },
            data: { estado: 'ACTIVA' }
          });

          // Marcar el vehículo como no disponible
          await tx.vehiculo.update({
            where: { id: renta.vehiculoId },
            data: { disponible: false }
          });

          console.log(`[Scheduler] ✓ Renta ${renta.noRenta} activada (vehículo: ${renta.vehiculo.noPlaca})`);
        });
      } catch (error) {
        console.error(`[Scheduler] Error activando renta ${renta.noRenta}:`, error);
      }
    }

    console.log(`[Scheduler] Proceso de activación completado`);
  } catch (error) {
    console.error('[Scheduler] Error en activarRentasPendientes:', error);
  }
}

/**
 * Inicia el scheduler para ejecutar la activación de rentas diariamente a las 00:01
 */
function startRentaScheduler() {
  console.log('[Scheduler] Iniciando scheduler para activación de rentas pendientes...');

  // Ejecutar cada día a las 00:01
  cron.schedule('1 0 * * *', () => {
    console.log('[Scheduler] Ejecutando tarea programada de activación de rentas...');
    activarRentasPendientes();
  });

  // También ejecutar al iniciar el servidor (útil para desarrollo)
  console.log('[Scheduler] Ejecutando verificación inicial...');
  activarRentasPendientes();

  console.log('[Scheduler] ✓ Scheduler iniciado correctamente (ejecutará diariamente a las 00:01)');
}

module.exports = {
  startRentaScheduler,
  activarRentasPendientes
};

