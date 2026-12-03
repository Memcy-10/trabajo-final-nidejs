'use strict';

const EventEmitter = require('events');
const env = require('../config/env');
const logger = require('../utils/logger');
const cryptoUtil = require('../utils/crypto');
const EmailService = require('./EmailService');
const CodigoVerificacionRepository = require('../repositories/CodigoVerificacionRepository');

// ============================================================================
// PATRON: OBSERVER
// Archivo: src/services/events.js
// Problema que resuelve: al registrar una cuenta (o pedir un reenvio) hay que
// generar la verificacion y enviar el correo, pero quien registra NO debe
// conocer esos detalles. AuthService publica el evento "cuenta.registrada" y
// este observador reacciona: anula codigos previos, crea un codigo numerico y
// un token de enlace (guardando SOLO sus hashes) y dispara el correo por
// EmailService. El emisor recibe el resultado del observador via promesa, pero
// los modulos permanecen desacoplados.
// ============================================================================

const emisor = new EventEmitter();
const EVENTO_CUENTA_REGISTRADA = 'cuenta.registrada';

// Observador: reacciona al evento y construye/envia la verificacion.
async function manejarCuentaRegistrada(payload, responder) {
  const { cuenta, baseUrl } = payload;
  try {
    // Reenviar/registrar ANNULA codigos y tokens anteriores de la cuenta.
    await CodigoVerificacionRepository.anularPendientesDeCuenta(cuenta.id);

    // Codigo numerico (TTL corto).
    const codigo = cryptoUtil.generarCodigo();
    const expiraCodigo = new Date(Date.now() + env.CODE_TTL_MINUTES * 60000);
    await CodigoVerificacionRepository.crear({
      cuentaId: cuenta.id,
      codigoHash: cryptoUtil.hashSha256(codigo),
      tipo: 'codigo',
      expiraEn: expiraCodigo,
    });

    // Token de enlace (TTL largo).
    const token = cryptoUtil.generarTokenEnlace();
    const expiraEnlace = new Date(Date.now() + env.LINK_TTL_HOURS * 3600000);
    await CodigoVerificacionRepository.crear({
      cuentaId: cuenta.id,
      codigoHash: cryptoUtil.hashSha256(token),
      tipo: 'enlace',
      expiraEn: expiraEnlace,
    });

    const enlace = `${baseUrl}/api/auth/verificar?token=${token}`;

    let emailEnviado = true;
    let emailError = null;
    try {
      await EmailService.enviarVerificacion({
        to_email: cuenta.correo,
        nombre: cuenta.nombre || '',
        codigo,
        enlace,
      });
    } catch (err) {
      // Un fallo de correo NO tumba el registro: la cuenta queda creada.
      emailEnviado = false;
      emailError = err.message;
    }

    responder({ emailEnviado, emailError });
  } catch (err) {
    logger.error('Error manejando el evento cuenta.registrada', err);
    responder({
      emailEnviado: false,
      emailError: 'No se pudo generar la verificacion',
    });
  }
}

emisor.on(EVENTO_CUENTA_REGISTRADA, manejarCuentaRegistrada);

// Publica el evento y espera el resultado del observador.
function emitirCuentaRegistrada(cuenta, baseUrl) {
  return new Promise((resolve) => {
    emisor.emit(EVENTO_CUENTA_REGISTRADA, { cuenta, baseUrl }, resolve);
  });
}

module.exports = { EVENTO_CUENTA_REGISTRADA, emitirCuentaRegistrada };
