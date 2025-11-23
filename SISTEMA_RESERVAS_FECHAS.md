# Sistema de Reservas por Fechas

## Resumen

El sistema ahora permite reservar vehículos para fechas futuras, incluso si el vehículo está actualmente en uso. El sistema valida automáticamente los conflictos de fechas y gestiona los estados de las rentas.

## Características Implementadas

### 1. Estados de Rentas

Las rentas ahora tienen 4 estados posibles:

- **PENDIENTE**: Renta programada para el futuro (fecha de inicio > hoy)
- **ACTIVA**: Renta en curso (fecha de inicio ≤ hoy y no devuelta)
- **DEVUELTO**: Vehículo devuelto
- **CANCELADA**: Renta cancelada

### 2. Validación de Disponibilidad por Fechas

#### Backend (`rent-a-car/src/routes/renta.js`)

Al crear una nueva renta, el sistema:

1. **Verifica que el vehículo exista** en la base de datos
2. **Busca conflictos de fechas** con rentas activas o pendientes:
   - La nueva renta empieza durante una renta existente
   - La nueva renta termina durante una renta existente
   - La nueva renta contiene completamente una renta existente
3. **Determina el estado inicial**:
   - Si `fechaRenta` > hoy → estado = `PENDIENTE`
   - Si `fechaRenta` ≤ hoy → estado = `ACTIVA`
4. **Actualiza disponibilidad del vehículo**:
   - Solo marca como no disponible si el estado es `ACTIVA`
   - Rentas pendientes no afectan la disponibilidad inmediata

#### Frontend (`rent-a-car-frontend/lib/vehicle-utils.ts`)

Nuevas funciones:

- `isVehiculoDisponibleEnFechas()`: Verifica disponibilidad para un rango de fechas específico
- `getVehiculosDisponiblesEnFechas()`: Filtra vehículos disponibles para fechas dadas

El formulario de rentas (`components/renta-form.tsx`) usa estas funciones para mostrar solo vehículos disponibles según las fechas seleccionadas.

### 3. Activación Automática de Rentas Pendientes

#### Scheduler (`rent-a-car/src/services/rentaScheduler.js`)

Un job programado que:

- **Se ejecuta diariamente a las 00:01** (usando `node-cron`)
- **Busca rentas pendientes** cuya fecha de inicio es hoy o anterior
- **Activa cada renta** en una transacción:
  - Cambia el estado de `PENDIENTE` a `ACTIVA`
  - Marca el vehículo como no disponible
- **Se ejecuta al iniciar el servidor** para verificación inmediata

### 4. Interfaz de Usuario

#### Página de Rentas (`app/rentas/page.tsx`)

**Nueva tarjeta de estadísticas:**
- Total Rentas
- **Pendientes** (nuevo)
- Activas
- Tardías
- Devueltas
- Ingresos del Mes

**Nueva pestaña:**
- Todas
- **Pendientes** (nuevo)
- Activas
- Tardías
- Devueltas
- Canceladas

**Badge de estado:**
- `PENDIENTE`: Badge amarillo con borde amarillo

## Ejemplo de Uso

### Caso: Honda CRV rentado del 14-16 de noviembre

**Situación:**
- Honda CRV tiene una renta ACTIVA del 14/11 al 16/11
- Hoy es 15/11

**Escenario 1: Intentar rentar del 15-17**
- ❌ **Rechazado**: Hay conflicto de fechas (la nueva renta empieza durante la renta existente)
- Mensaje: "El vehículo ya está reservado desde 14/11/2025 hasta 16/11/2025"

**Escenario 2: Intentar rentar del 17-20**
- ✅ **Permitido**: No hay conflicto de fechas
- Estado: `PENDIENTE` (porque la fecha de inicio es futura)
- El vehículo aún aparece como "En Renta" hasta que se complete la renta actual
- El 17/11 a las 00:01, el scheduler activará automáticamente esta renta

**Escenario 3: Intentar rentar del 13-15**
- ❌ **Rechazado**: Hay conflicto de fechas (la nueva renta termina durante la renta existente)

**Escenario 4: Intentar rentar del 13-18**
- ❌ **Rechazado**: Hay conflicto de fechas (la nueva renta contiene completamente la renta existente)

## Flujo de Trabajo

```
1. Usuario selecciona fechas de renta (17-20 noviembre)
   ↓
2. Sistema filtra vehículos disponibles para esas fechas
   ↓
3. Usuario selecciona Honda CRV (disponible 17-20)
   ↓
4. Sistema crea renta con estado PENDIENTE
   ↓
5. El 17/11 a las 00:01, el scheduler:
   - Encuentra la renta pendiente
   - Cambia estado a ACTIVA
   - Marca vehículo como no disponible
   ↓
6. Honda CRV ahora aparece como "En Renta"
```

## Beneficios

1. **Mayor utilización de la flota**: Los vehículos pueden ser reservados con anticipación
2. **Mejor planificación**: Los clientes pueden asegurar vehículos para fechas futuras
3. **Automatización**: No se requiere intervención manual para activar rentas programadas
4. **Prevención de conflictos**: El sistema valida automáticamente solapamientos de fechas
5. **Visibilidad**: UI clara muestra rentas pendientes vs activas

## Archivos Modificados

### Backend
- `rent-a-car/src/routes/renta.js`: Validación de conflictos de fechas
- `rent-a-car/src/services/rentaScheduler.js`: Scheduler de activación (nuevo)
- `rent-a-car/src/app.js`: Integración del scheduler

### Frontend
- `rent-a-car-frontend/lib/vehicle-utils.ts`: Funciones de disponibilidad por fechas
- `rent-a-car-frontend/components/renta-form.tsx`: Filtrado dinámico de vehículos
- `rent-a-car-frontend/app/rentas/page.tsx`: UI para rentas pendientes

### Dependencias
- `node-cron`: Para programar la ejecución del scheduler

## Consideraciones

1. **Zona horaria**: El scheduler usa la hora del servidor. Asegúrate de que esté configurada correctamente.
2. **Transacciones**: Todas las operaciones de activación usan transacciones de Prisma para garantizar consistencia.
3. **Manejo de errores**: Si una renta individual falla al activarse, el scheduler continúa con las demás.
4. **Logs**: El scheduler registra todas sus operaciones en la consola del servidor.

## Testing

Para probar el sistema:

1. Crear una renta con fecha de inicio = mañana
2. Verificar que aparece como "PENDIENTE" en la UI
3. Verificar que el vehículo aún puede ser reservado para otras fechas
4. Cambiar la fecha del servidor o esperar hasta mañana
5. Verificar que el scheduler activa la renta automáticamente

