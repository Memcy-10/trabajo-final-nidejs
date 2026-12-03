// src/routes/perfilSocialRoutes.js
// Rutas de perfiles sociales (llave compuesta red_social_id + usuario_id).
const express = require('express');
const PerfilSocialController = require('../controllers/PerfilSocialController');

const router = express.Router();

router.get('/', PerfilSocialController.listar);
router.get('/usuario/:usuarioId', PerfilSocialController.listarPorUsuario);
router.post('/', PerfilSocialController.crear);
router.put('/:redSocialId/:usuarioId', PerfilSocialController.actualizar);
router.delete('/:redSocialId/:usuarioId', PerfilSocialController.eliminar);

module.exports = router;
