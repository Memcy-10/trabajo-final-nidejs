// src/routes/index.js
// Router raiz del API. Todo lo montado aqui queda protegido por el
// middleware de autenticacion (se aplica en app.js sobre '/api').
const express = require('express');
const usuarioRoutes = require('./usuarioRoutes');
const telefonoRoutes = require('./telefonoRoutes');
const redSocialRoutes = require('./redSocialRoutes');
const perfilSocialRoutes = require('./perfilSocialRoutes');

const router = express.Router();

router.use('/usuarios', usuarioRoutes);
router.use('/telefonos', telefonoRoutes);
router.use('/redes-sociales', redSocialRoutes);
router.use('/perfiles-sociales', perfilSocialRoutes);

module.exports = router;
