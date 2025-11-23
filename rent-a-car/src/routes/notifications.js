const express = require('express');
const { verifyJWT, requireAdmin } = require('../middleware/auth');
const notificationScheduler = require('../services/notificationScheduler');

const router = express.Router();

// Endpoint para ejecutar verificación manual de notificaciones (solo admin)
router.post('/check', verifyJWT, requireAdmin, async (req, res) => {
  try {
    await notificationScheduler.runManualCheck();
    
    res.json({
      success: true,
      message: 'Verificación de notificaciones ejecutada manualmente'
    });
  } catch (error) {
    console.error('Error ejecutando verificación manual:', error);
    res.status(500).json({
      success: false,
      message: 'Error ejecutando verificación de notificaciones'
    });
  }
});

module.exports = router;
