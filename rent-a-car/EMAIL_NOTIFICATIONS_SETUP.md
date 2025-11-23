# 📧 Configuración de Notificaciones por Correo Electrónico

## 🚀 Sistema Implementado

El sistema CarGo! ahora incluye un sistema completo de notificaciones por correo electrónico que se activa automáticamente en diferentes eventos relacionados con las rentas.

## 📋 Tipos de Notificaciones

### 1. **Notificación de Renta Creada** ✅
- **Cuándo**: Cuando se crea una nueva renta
- **Contenido**: Detalles del vehículo, fechas, duración y monto total
- **Estilo**: Email con diseño profesional y información completa

### 2. **Notificación de Renta Cancelada** ❌
- **Cuándo**: Cuando una renta es cancelada
- **Contenido**: Detalles de la renta cancelada
- **Estilo**: Email con alerta visual de cancelación

### 3. **Recordatorio de Devolución** ⏰
- **Cuándo**: 1 día antes de la fecha de devolución prevista
- **Contenido**: Recordatorio amigable con detalles de la devolución
- **Estilo**: Email con color de advertencia suave

### 4. **Notificación de Devolución Completada** ✅
- **Cuándo**: Cuando un vehículo es devuelto
- **Contenido**: Confirmación de devolución exitosa
- **Estilo**: Email con confirmación positiva

### 5. **Notificación de Retraso** ⚠️
- **Cuándo**: Cada 7 días después de la fecha de devolución prevista
- **Contenido**: Alerta de retraso con información de cargos adicionales
- **Estilo**: Email con alerta visual fuerte

## 🔧 Configuración

### Variables de Entorno Requeridas

Agrega estas variables a tu archivo `.env`:

```env
# Configuración de Correo Electrónico
EMAIL_USER="tu-email@gmail.com"
EMAIL_PASS="tu-app-password-de-gmail"
```

### Configuración para Gmail

1. **Habilitar 2FA** en tu cuenta de Gmail
2. **Generar App Password**:
   - Ve a Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Genera una contraseña específica para la aplicación
3. **Usar la App Password** como `EMAIL_PASS`

### Otros Proveedores de Correo

Para otros proveedores, modifica la configuración en `src/services/emailService.js`:

```javascript
// Para Outlook/Hotmail
this.transporter = nodemailer.createTransporter({
  service: 'hotmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Para Yahoo
this.transporter = nodemailer.createTransporter({
  service: 'yahoo',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## 🎯 Funcionalidades Implementadas

### Campo de Correo Obligatorio
- ✅ Campo agregado al formulario de clientes
- ✅ Validación de formato de correo
- ✅ Campo único en la base de datos
- ✅ Validación en tiempo real

### Sistema de Notificaciones Automáticas
- ✅ Notificaciones instantáneas en eventos de renta
- ✅ Programador automático de recordatorios
- ✅ Sistema de notificaciones de retraso
- ✅ Manejo de errores sin afectar operaciones principales

### Programador de Notificaciones
- ✅ Verificación cada hora
- ✅ Recordatorios 1 día antes de devolución
- ✅ Notificaciones de retraso cada 7 días
- ✅ Endpoint manual para testing (admin)

## 📊 Estructura de Base de Datos

### Tabla Clientes Actualizada
```sql
ALTER TABLE clientes 
ADD COLUMN email VARCHAR UNIQUE NOT NULL;
```

### Migración Aplicada
- ✅ Migración `20251016172000_make_email_required_and_unique` aplicada
- ✅ Campo email es obligatorio y único
- ✅ Prisma Client regenerado

## 🧪 Testing

### Endpoint de Prueba Manual
```bash
POST /api/notifications/check
Authorization: Bearer <admin-token>
```

Este endpoint ejecuta manualmente todas las verificaciones de notificaciones.

### Logs del Sistema
El sistema registra todas las actividades de notificación:
- ✅ Correos enviados exitosamente
- ❌ Errores en envío de correos
- 🔍 Verificaciones programadas
- 📧 Contadores de notificaciones enviadas

## 📝 Ejemplos de Emails

### Email de Renta Creada
```
🚗 Renta Confirmada - CarGo!

Estimado/a Juan Pérez,

Su renta ha sido confirmada exitosamente. A continuación los detalles:

📋 Detalles de la Renta
• Vehículo: Toyota Corolla 2020 (A123456)
• Fecha de Renta: 16/10/2025
• Fecha de Devolución: 20/10/2025
• Duración: 4 días
• Monto por Día: $5000
• Total: $20000
```

### Email de Recordatorio
```
⏰ Recordatorio de Devolución - CarGo!

Estimado/a Juan Pérez,

Le recordamos que mañana vence el plazo para devolver su vehículo rentado.

📋 Detalles de la Renta
• Vehículo: Toyota Corolla 2020 (A123456)
• Fecha de Devolución: 20/10/2025
• Días de Renta: 4 días

Importante: Por favor asegúrese de devolver el vehículo en la fecha indicada para evitar cargos adicionales.
```

### Email de Retraso
```
⚠️ RETRASO EN DEVOLUCIÓN - CarGo!

Estimado/a Juan Pérez,

ATENCIÓN: Su vehículo rentado se encuentra en retraso de devolución.

📋 Detalles del Retraso
• Vehículo: Toyota Corolla 2020 (A123456)
• Fecha de Devolución Prevista: 20/10/2025
• Días de Retraso: 3 días
• Monto por Día: $5000

⚠️ IMPORTANTE: Los cargos adicionales por retraso se aplicarán según nuestras políticas.

Esta notificación se enviará cada 7 días hasta que el vehículo sea devuelto.
```

## 🔒 Seguridad

- ✅ Las notificaciones no bloquean las operaciones principales
- ✅ Errores de correo se registran pero no fallan las transacciones
- ✅ Endpoint de testing solo accesible para administradores
- ✅ Configuración de correo aislada en variables de entorno

## 🚀 Activación

El sistema se activa automáticamente al iniciar el servidor:
- ✅ Programador de notificaciones inicia automáticamente
- ✅ Verificaciones cada hora
- ✅ Notificaciones instantáneas en eventos de renta

## 📞 Soporte

Si tienes problemas con las notificaciones:
1. Verifica las variables de entorno
2. Revisa los logs del servidor
3. Prueba el endpoint manual de notificaciones
4. Verifica la configuración del proveedor de correo

---

**¡Sistema de notificaciones por correo implementado exitosamente!** 🎉

El sistema CarGo! ahora mantiene a los clientes informados automáticamente sobre todas las actividades relacionadas con sus rentas.
