const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function repararVehiculos() {
  console.log('🔧 Iniciando reparación de disponibilidad de vehículos...\n');

  try {
    // 1. Obtener todos los vehículos
    const vehiculos = await prisma.vehiculo.findMany();

    // 2. Para cada vehículo, verificar si tiene rentas activas
    let vehiculosActualizados = 0;
    
    for (const vehiculo of vehiculos) {
      const rentasActivas = await prisma.renta.findMany({
        where: {
          vehiculoId: vehiculo.id,
          estado: 'ACTIVA'
        }
      });

      const debeEstarDisponible = rentasActivas.length === 0;
      
      // Si el estado no coincide, actualizar
      if (vehiculo.disponible !== debeEstarDisponible || !vehiculo.estado) {
        await prisma.vehiculo.update({
          where: { id: vehiculo.id },
          data: {
            disponible: debeEstarDisponible,
            estado: true // Marcar todos los vehículos como activos
          }
        });
      
        vehiculosActualizados++;
      }
    }

    // 3. Mostrar resumen final
    const disponibles = await prisma.vehiculo.count({ where: { disponible: true } });
    const enRenta = await prisma.vehiculo.count({ where: { disponible: false } });
    const rentasActivas = await prisma.renta.count({ where: { estado: 'ACTIVA' } });

    console.log(`\n📈 Estado final:`);
    console.log(`   - Vehículos disponibles: ${disponibles}`);
    console.log(`   - Vehículos en renta: ${enRenta}`);
    console.log(`   - Rentas activas: ${rentasActivas}`);

  } catch (error) {
    console.error('Error durante la reparación:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar el script
repararVehiculos();

