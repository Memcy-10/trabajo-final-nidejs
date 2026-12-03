// src/routes/redSocialRoutes.js
// Rutas de redes sociales.
const express = require('express');
const RedSocialController = require('../controllers/RedSocialController');

const router = express.Router();

router.get('/', RedSocialController.listar);
router.post('/', RedSocialController.crear);
router.put('/:id', RedSocialController.actualizar);
router.delete('/:id', RedSocialController.eliminar);

module.exports = router;
