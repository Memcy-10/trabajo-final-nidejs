'use strict';

const express = require('express');
const auth = require('../middleware/auth');
const { generarReportePersonas } = require('../controllers/ReporteController');

const router = express.Router();

// GET /api/reportes/personas -> PDF (requiere token valido).
router.get('/personas', auth, generarReportePersonas);

module.exports = router;
