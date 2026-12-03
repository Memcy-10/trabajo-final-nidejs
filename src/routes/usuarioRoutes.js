// src/routes/usuarioRoutes.js
// Rutas de personas. IMPORTANTE: '/detalle' se declara ANTES de '/:id'
// para que no sea capturada por el parametro comodin.
const express = require('express');
const UsuarioController = require('../controllers/UsuarioController');

const router = express.Router();

router.get('/', UsuarioController.listar);
router.get('/detalle', UsuarioController.detalle);
router.get('/:id', UsuarioController.obtener);
router.post('/', UsuarioController.crear);
router.put('/:id', UsuarioController.actualizar);
router.delete('/:id', UsuarioController.eliminar);

module.exports = router;
