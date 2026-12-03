'use strict';

const express = require('express');
const reporteRoutes = require('./reporteRoutes');

const router = express.Router();

// Agrupa las rutas del dominio de reportes bajo /api/reportes.
router.use('/reportes', reporteRoutes);

module.exports = router;
