'use strict';

const express = require('express');
const AuthController = require('../controllers/AuthController');
const { autenticar } = require('../middleware/auth');

const router = express.Router();

// --- Verificacion por correo ---
router.post('/registro', AuthController.registrar);
router.post('/verificar', AuthController.verificarCodigo);
router.get('/verificar', AuthController.verificarToken);
router.post('/reenviar-verificacion', AuthController.reenviarVerificacion);

// --- Sesion ---
router.post('/login', AuthController.login);
router.get('/perfil', autenticar, AuthController.perfil);

// --- OAuth 2.0 (intercambio del codigo por JWT) ---
router.post('/oauth/token', AuthController.oauthToken);
router.get('/oauth/resultado', AuthController.oauthResultado);

// --- OAuth 2.0 (Google / Facebook) ---
router.get('/google', AuthController.iniciarOAuth('google'));
router.get('/google/callback', AuthController.callbackOAuth('google', { devolverToken: true }));
router.get('/facebook', AuthController.iniciarOAuth('facebook'));
router.get('/facebook/callback', AuthController.callbackOAuth('facebook'));

module.exports = router;
