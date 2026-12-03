// src/routes/telefonoRoutes.js
// Rutas de telefonos. '/usuario/:usuarioId' antes de '/:id'.
const express = require('express');
const TelefonoController = require('../controllers/TelefonoController');

const router = express.Router();

router.get('/', TelefonoController.listar);
router.get('/usuario/:usuarioId', TelefonoController.listarPorUsuario);
router.post('/', TelefonoController.crear);
router.put('/:id', TelefonoController.actualizar);
router.delete('/:id', TelefonoController.eliminar);

module.exports = router;
