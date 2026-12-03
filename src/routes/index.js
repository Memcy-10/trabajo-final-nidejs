'use strict';

const express = require('express');
const authRoutes = require('./authRoutes');

// Agrupador de rutas de la API. Todo el servicio de autenticacion cuelga de
// /api/auth.
const router = express.Router();

router.use('/auth', authRoutes);

module.exports = router;
