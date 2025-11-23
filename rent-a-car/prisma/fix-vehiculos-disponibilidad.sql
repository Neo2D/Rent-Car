-- Script de reparación para liberar vehículos con rentas devueltas o canceladas
-- Ejecutar este script una sola vez para corregir los datos existentes

-- 1. Marcar todos los vehículos como disponibles y activos si no tienen rentas activas
UPDATE "Vehiculo" v
SET 
  "disponible" = true,
  "estado" = true,
  "updatedAt" = NOW()
WHERE v.id NOT IN (
  SELECT DISTINCT "vehiculoId"
  FROM "Renta"
  WHERE "estado" = 'ACTIVA'
);

-- 2. Marcar como no disponibles solo los vehículos con rentas activas
UPDATE "Vehiculo" v
SET 
  "disponible" = false,
  "updatedAt" = NOW()
WHERE v.id IN (
  SELECT DISTINCT "vehiculoId"
  FROM "Renta"
  WHERE "estado" = 'ACTIVA'
);

-- 3. Verificar el resultado
SELECT 
  v.id,
  v."descripcion",
  v."noPlaca",
  v."disponible",
  v."estado",
  COUNT(r.id) FILTER (WHERE r."estado" = 'ACTIVA') as rentas_activas,
  COUNT(r.id) FILTER (WHERE r."estado" = 'DEVUELTO') as rentas_devueltas,
  COUNT(r.id) FILTER (WHERE r."estado" = 'CANCELADA') as rentas_canceladas
FROM "Vehiculo" v
LEFT JOIN "Renta" r ON v.id = r."vehiculoId"
GROUP BY v.id, v."descripcion", v."noPlaca", v."disponible", v."estado"
ORDER BY v.id;

