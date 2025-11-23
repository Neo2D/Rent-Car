const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🧹 Iniciando limpieza y actualización de datos...\n')

  try {
    // 1. Eliminar todas las rentas
    console.log('📋 Eliminando todas las rentas...')
    const deletedRentas = await prisma.renta.deleteMany({})
    console.log(`✅ ${deletedRentas.count} rentas eliminadas\n`)

    // 2. Eliminar todas las inspecciones
    console.log('🔍 Eliminando todas las inspecciones...')
    const deletedInspecciones = await prisma.inspeccion.deleteMany({})
    console.log(`✅ ${deletedInspecciones.count} inspecciones eliminadas\n`)

    // 3. Actualizar todos los vehículos para que estén disponibles
    console.log('🚗 Actualizando estado de vehículos...')
    const updatedDisponibilidad = await prisma.vehiculo.updateMany({
      data: {
        disponible: true,
        estado: true
      }
    })
    console.log(`✅ ${updatedDisponibilidad.count} vehículos actualizados a disponibles\n`)

    // 4. Asignar monto por día a los vehículos existentes
    console.log('💰 Asignando monto por día a vehículos...')
    const vehiculos = await prisma.vehiculo.findMany()
    
    let vehiculosActualizados = 0
    for (const vehiculo of vehiculos) {
      // Asignar un monto por día basado en el tipo de vehículo (ejemplo)
      // Puedes ajustar estos valores según lo que necesites
      const tipoVehiculo = await prisma.tipoVehiculo.findUnique({
        where: { id: vehiculo.tipoVehiculoId }
      })
      
      let montoPorDia = 5000 // Monto por defecto
      
      // Asignar montos diferentes según el tipo
      if (tipoVehiculo) {
        const tipo = tipoVehiculo.descripcion.toLowerCase()
        if (tipo.includes('suv') || tipo.includes('camioneta')) {
          montoPorDia = 7000
        } else if (tipo.includes('sedan')) {
          montoPorDia = 5000
        } else if (tipo.includes('compacto') || tipo.includes('economico')) {
          montoPorDia = 4000
        } else if (tipo.includes('lujo') || tipo.includes('premium')) {
          montoPorDia = 10000
        }
      }
      
      await prisma.vehiculo.update({
        where: { id: vehiculo.id },
        data: { montoPorDia }
      })
      
      vehiculosActualizados++
      console.log(`   ✓ Vehículo ${vehiculo.noPlaca}: $${montoPorDia}/día`)
    }
    
    console.log(`\n✅ ${vehiculosActualizados} vehículos actualizados con monto por día\n`)

    console.log('✨ Limpieza y actualización completada exitosamente!\n')
    console.log('📊 Resumen:')
    console.log(`   - Rentas eliminadas: ${deletedRentas.count}`)
    console.log(`   - Inspecciones eliminadas: ${deletedInspecciones.count}`)
    console.log(`   - Vehículos actualizados: ${vehiculosActualizados}`)

  } catch (error) {
    console.error('❌ Error durante la limpieza:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })

