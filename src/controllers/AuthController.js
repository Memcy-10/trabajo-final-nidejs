'use strict';

const env = require('../config/env');
const logger = require('../utils/logger');
const AuthService = require('../services/AuthService');
const validators = require('../utils/validators');

// Controlador: traduce HTTP <-> servicio. NO contiene SQL.
// Toda validacion de entrada se hace aqui (400 con campo y motivo).
function baseUrlDe(req) {
  return `${req.protocol}://${req.get('host')}`;
}

function escaparHtml(valor) {
  return String(valor == null ? '' : valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const AuthController = {
  // POST /api/auth/registro
  async registrar(req, res, next) {
    try {
      const correo = validators.validarCorreo(req.body.correo);
      const password = validators.validarPassword(req.body.password);
      const nombre = validators.validarNombre(req.body.nombre);

      const { cuenta, emailEnviado, emailError } = await AuthService.registrar(
        { correo, password, nombre },
        baseUrlDe(req)
      );

      return res.status(201).json({
        mensaje: emailEnviado
          ? 'Cuenta creada. Revisa tu correo para verificarla.'
          : 'Cuenta creada, pero no se pudo enviar el correo de verificacion. Puedes solicitar un reenvio.',
        cuenta: cuenta.toPublico(),
        emailEnviado,
        emailError: emailError || null,
      });
    } catch (err) {
      return next(err);
    }
  },

  // POST /api/auth/verificar  { correo, codigo }
  async verificarCodigo(req, res, next) {
    try {
      const correo = validators.validarCorreo(req.body.correo);
      const codigo = validators.validarCodigo(req.body.codigo);
      const cuenta = await AuthService.verificarCodigo({ correo, codigo });
      return res.status(200).json({
        mensaje: 'Cuenta verificada correctamente.',
        cuenta: cuenta.toPublico(),
      });
    } catch (err) {
      return next(err);
    }
  },

  // GET /api/auth/verificar?token=...
  async verificarToken(req, res, next) {
    try {
      const token = validators.validarTokenEnlace(req.query.token);
      const cuenta = await AuthService.verificarToken(token);
      return res
        .status(200)
        .type('html')
        .send(
          `<!doctype html><html lang="es"><head><meta charset="utf-8">` +
            `<title>Verificacion</title></head><body>` +
            `<h1>Cuenta verificada</h1>` +
            `<p>El correo <strong>${escaparHtml(cuenta.correo)}</strong> fue verificado correctamente.</p>` +
            `</body></html>`
        );
    } catch (err) {
      return next(err);
    }
  },

  // POST /api/auth/reenviar-verificacion  { correo }
  async reenviarVerificacion(req, res, next) {
    try {
      const correo = validators.validarCorreo(req.body.correo);
      const resultado = await AuthService.reenviarVerificacion(
        { correo },
        baseUrlDe(req)
      );
      return res.status(200).json(resultado);
    } catch (err) {
      return next(err);
    }
  },

  // POST /api/auth/login  { correo, password }
  async login(req, res, next) {
    try {
      const correo = validators.validarCorreo(req.body.correo);
      const password = validators.validarPasswordLogin(req.body.password);
      const cuenta = await AuthService.login({ correo, password });
      const token = AuthService.generarToken(cuenta);
      return res.status(200).json({
        mensaje: 'Inicio de sesion exitoso.',
        token,
        tipo: 'Bearer',
        expiraEn: env.JWT_EXPIRES_IN,
        cuenta: cuenta.toPublico(),
      });
    } catch (err) {
      return next(err);
    }
  },

  // GET /api/auth/perfil (protegida)
  async perfil(req, res, next) {
    try {
      const id = validators.validarIdPositivo(req.cuenta.sub, 'sub');
      const cuenta = await AuthService.obtenerPerfil(id);
      return res.status(200).json({ cuenta });
    } catch (err) {
      return next(err);
    }
  },

  // GET /api/auth/:proveedor  (inicia el flujo OAuth)
  iniciarOAuth(proveedor) {
    return async (req, res, next) => {
      try {
        const url = await AuthService.urlAutorizacionOAuth(proveedor);
        return res.redirect(url);
      } catch (err) {
        return next(err);
      }
    };
  },

  // GET /api/auth/:proveedor/callback
  // Si devolverToken es true (Google), el login se completa en un solo paso:
  // el callback responde directamente con el JWT, sin codigo de intercambio.
  callbackOAuth(proveedor, { devolverToken = false } = {}) {
    return async (req, res) => {
      try {
        const cuenta = await AuthService.procesarCallbackOAuth(proveedor, {
          code: req.query.code,
          state: req.query.state,
        });

        if (devolverToken) {
          const token = AuthService.generarToken(cuenta);
          return res.status(200).json({
            mensaje: 'Inicio de sesion OAuth exitoso.',
            token,
            tipo: 'Bearer',
            expiraEn: env.JWT_EXPIRES_IN,
            cuenta: cuenta.toPublico(),
          });
        }

        const codigo = await AuthService.generarCodigoIntercambio(cuenta.id);
        // El JWT NUNCA viaja en la URL: solo el codigo de un solo uso.
        const destino = new URL(env.APP_REDIRECT_URL);
        destino.searchParams.set('codigo', codigo);
        return res.redirect(destino.toString());
      } catch (err) {
        logger.warn('Callback OAuth fallido', {
          proveedor,
          error: err.message,
        });
        if (devolverToken) {
          return res.status(401).json({
            error: 'Error de autenticacion OAuth',
            detalles: [err.message || 'No se pudo completar el login con Google'],
          });
        }
        const destino = new URL(env.APP_REDIRECT_URL);
        destino.searchParams.set(
          'error',
          err.message || 'Error de autenticacion OAuth'
        );
        return res.redirect(destino.toString());
      }
    };
  },

  // POST /api/auth/oauth/token  { codigo }
  async oauthToken(req, res, next) {
    try {
      const codigo = validators.validarCodigo(req.body.codigo);
      const { cuenta, token } = await AuthService.canjearCodigoOAuth(codigo);
      return res.status(200).json({
        mensaje: 'Intercambio OAuth exitoso.',
        token,
        tipo: 'Bearer',
        expiraEn: env.JWT_EXPIRES_IN,
        cuenta: cuenta.toPublico(),
      });
    } catch (err) {
      return next(err);
    }
  },

  // GET /api/auth/oauth/resultado?codigo=  (utilidad de prueba)
  oauthResultado(req, res) {
    const codigo = req.query.codigo || '';
    const error = req.query.error || '';
    return res
      .status(200)
      .type('html')
      .send(
        `<!doctype html><html lang="es"><head><meta charset="utf-8">` +
          `<title>Resultado OAuth</title></head><body>` +
          `<h1>Resultado OAuth</h1>` +
          (error
            ? `<p style="color:#b00">Error: ${escaparHtml(error)}</p>`
            : `<p>Codigo recibido: <code>${escaparHtml(codigo)}</code></p>` +
              `<p>Intercambialo por un JWT en <code>POST /api/auth/oauth/token</code>.</p>`) +
          `</body></html>`
      );
  },
};

module.exports = AuthController;
