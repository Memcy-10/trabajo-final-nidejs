'use strict';

const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');
const logger = require('../utils/logger');
const { InternalError } = require('../errors/AppError');

// ============================================================================
// PATRON: SINGLETON
// Archivo: src/services/EmailService.js
// Problema que resuelve: un unico cliente de EmailJS compartido y una unica
// politica de manejo de fallos de envio. Cualquier fallo se registra y se lanza
// como AppError (500) para que quien llama decida sin tumbar el servicio.
// ============================================================================
class EmailService {
  async enviarVerificacion({ to_email, nombre, codigo, enlace }) {
    try {
      const respuesta = await emailjs.send(
        env.EMAILJS_SERVICE_ID,
        env.EMAILJS_TEMPLATE_ID,
        // Plantilla: to_email, nombre, codigo, enlace
        { to_email, nombre, codigo, enlace },
        {
          publicKey: env.EMAILJS_PUBLIC_KEY,
          privateKey: env.EMAILJS_PRIVATE_KEY,
        }
      );
      logger.info('Correo de verificacion enviado', { to_email });
      return respuesta;
    } catch (err) {
      logger.error('Fallo al enviar correo con EmailJS', err);
      throw new InternalError('No se pudo enviar el correo de verificacion', [
        'fallo del proveedor de correo',
      ]);
    }
  }
}

module.exports = new EmailService();
