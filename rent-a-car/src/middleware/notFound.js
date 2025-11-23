const notFound = (req, res) => {
    res.status(404).json({
      success: false,
      message: `Ruta ${req.method} ${req.originalUrl} no encontrada`,
      availableEndpoints: {
        auth: '/api/auth',
        tiposVehiculo: '/api/tipos-vehiculo',
        marcas: '/api/marcas',
        modelos: '/api/modelos',
        tiposCombustible: '/api/tipos-combustible',
        vehiculos: '/api/vehiculos',
        clientes: '/api/clientes',
        empleados: '/api/empleados',
        inspecciones: '/api/inspecciones',
        rentas: '/api/rentas',
        reportes: '/api/reportes',
        docs: '/api-docs'
      }
    });
  };
  
  module.exports = notFound;