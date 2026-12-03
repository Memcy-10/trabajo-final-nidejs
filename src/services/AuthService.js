'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const logger = require('../utils/logger');
const cryptoUtil = require('../utils/crypto');
const CuentaRepository = require('../repositories/CuentaRepository');
const CodigoVerificacionRepository = require('../repositories/CodigoVerificacionRepository');
const OAuthCodigoRepository = require('../repositories/OAuthCodigoRepository');
const { emitirCuentaRegistrada } = require('./events');
const CorreoStrategy = require('../strategies/CorreoStrategy');
const GoogleStrategy = require('../strategies/GoogleStrategy');
const FacebookStrategy = require('../strategies/FacebookStrategy');
const {
  ConflictError,
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} = require('../errors/AppError');

// ============================================================================
// Servicio de autenticacion: orquesta el flujo (NO contiene SQL, que vive en
// los repositorios) y selecciona la estrategia de login adecuada.
// ============================================================================
class AuthService {
  #estrategias;

  constructor() {
    // PATRON STRATEGY: mapa proveedor -> estrategia intercambiable.
    this.#estrategias = {
      correo: CorreoStrategy,
      google: GoogleStrategy,
      facebook: FacebookStrategy,
    };
  }

  #baseUrlPorDefecto() {
    return `http://localhost:${env.PORT}`;
  }

  // Genera el JWT HS256 compartido con gestion y reportes.
  generarToken(cuenta) {
    return jwt.sign({ correo: cuenta.correo }, env.JWT_SECRET, {
      subject: String(cuenta.id),
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: 'HS256',
    });
  }

  // --- Registro con correo/contrasena ---
  async registrar({ correo, password, nombre }, baseUrl) {
    const existente = await CuentaRepository.buscarPorCorreo(correo);
    if (existente) {
      throw new ConflictError('El correo ya esta registrado', [
        'correo: ya existe una cuenta con este correo',
      ]);
    }

    const salt = cryptoUtil.generarSalt();
    const hash = await cryptoUtil.hashPassword(password, salt);

    const cuenta = await CuentaRepository.crear({
      correo,
      nombre,
      passwordHash: hash,
      passwordSalt: salt,
      verificada: false,
    });

    // PATRON OBSERVER: publicar "cuenta.registrada" dispara el correo.
    const resultado = await emitirCuentaRegistrada(
      cuenta,
      baseUrl || this.#baseUrlPorDefecto()
    );

    return {
      cuenta,
      emailEnviado: resultado.emailEnviado,
      emailError: resultado.emailError,
    };
  }

  // --- Verificacion por codigo numerico ---
  async verificarCodigo({ correo, codigo }) {
    const invalido = () =>
      new BadRequestError('Verificacion invalida', [
        'codigo invalido, usado, expirado o intentos agotados',
      ]);

    const cuenta = await CuentaRepository.buscarPorCorreo(correo);
    if (!cuenta) throw invalido();

    const registro = await CodigoVerificacionRepository.buscarPendientePorCuenta(
      cuenta.id,
      'codigo'
    );
    if (!registro) throw invalido();
    if (new Date(registro.expiraEn).getTime() < Date.now()) throw invalido();
    if (registro.intentos >= env.MAX_INTENTOS) throw invalido();

    const coincide =
      cryptoUtil.hashSha256(codigo) === registro.codigoHash;
    if (!coincide) {
      await CodigoVerificacionRepository.incrementarIntentos(registro.id);
      throw invalido();
    }

    await CodigoVerificacionRepository.marcarUsado(registro.id);
    await CodigoVerificacionRepository.anularPendientesDeCuenta(cuenta.id);
    return CuentaRepository.marcarVerificada(cuenta.id);
  }

  // --- Verificacion por token de enlace ---
  async verificarToken(token) {
    const invalido = () =>
      new BadRequestError('Verificacion invalida', [
        'token invalido, usado o expirado',
      ]);

    const registro = await CodigoVerificacionRepository.buscarPorHashTipo(
      cryptoUtil.hashSha256(token),
      'enlace'
    );
    if (!registro || registro.usado) throw invalido();
    if (new Date(registro.expiraEn).getTime() < Date.now()) throw invalido();

    await CodigoVerificacionRepository.marcarUsado(registro.id);
    await CodigoVerificacionRepository.anularPendientesDeCuenta(registro.cuentaId);
    return CuentaRepository.marcarVerificada(registro.cuentaId);
  }

  // --- Reenvio de verificacion (annula codigos/tokens previos) ---
  async reenviarVerificacion({ correo }, baseUrl) {
    const cuenta = await CuentaRepository.buscarPorCorreo(correo);
    // No revelamos si el correo existe: respuesta generica 200.
    if (!cuenta) {
      return { mensaje: 'Si el correo esta registrado, recibiras la verificacion.' };
    }
    if (cuenta.verificada) {
      return { mensaje: 'La cuenta ya esta verificada.' };
    }

    const resultado = await emitirCuentaRegistrada(
      cuenta,
      baseUrl || this.#baseUrlPorDefecto()
    );
    return {
      mensaje: 'Verificacion reenviada.',
      emailEnviado: resultado.emailEnviado,
      emailError: resultado.emailError,
    };
  }

  // --- Login por correo (delegado a la estrategia) ---
  async login({ correo, password }) {
    return this.#estrategias.correo.autenticar({ correo, password });
  }

  // --- OAuth: construccion de la URL de autorizacion ---
  #obtenerEstrategia(proveedor) {
    const estrategia = this.#estrategias[proveedor];
    if (!estrategia || (proveedor !== 'google' && proveedor !== 'facebook')) {
      throw new NotFoundError('Proveedor OAuth no soportado', [
        `proveedor: ${proveedor}`,
      ]);
    }
    return estrategia;
  }

  async urlAutorizacionOAuth(proveedor) {
    return this.#obtenerEstrategia(proveedor).crearUrlAutorizacion();
  }

  // --- OAuth: callback (valida state y resuelve la cuenta) ---
  async procesarCallbackOAuth(proveedor, { code, state }) {
    return this.#obtenerEstrategia(proveedor).autenticar({ code, state });
  }

  // --- OAuth: crea el codigo de intercambio de un solo uso ---
  async generarCodigoIntercambio(cuentaId) {
    const codigo = cryptoUtil.generarCodigoOAuth();
    const expiraEn = new Date(
      Date.now() + env.OAUTH_CODE_TTL_MINUTES * 60000
    );
    await OAuthCodigoRepository.crear({
      codigoHash: cryptoUtil.hashSha256(codigo),
      cuentaId,
      expiraEn,
    });
    return codigo;
  }

  // --- OAuth: canje del codigo por JWT ---
  async canjearCodigoOAuth(codigo) {
    const registro = await OAuthCodigoRepository.buscarPorHash(
      cryptoUtil.hashSha256(codigo)
    );
    if (!registro || registro.usado) {
      throw new UnauthorizedError('Codigo OAuth invalido', [
        'codigo invalido, usado o expirado',
      ]);
    }
    if (new Date(registro.expira_en).getTime() < Date.now()) {
      throw new UnauthorizedError('Codigo OAuth invalido', [
        'codigo invalido, usado o expirado',
      ]);
    }

    await OAuthCodigoRepository.marcarUsado(registro.id);

    const cuenta = await CuentaRepository.buscarPorId(registro.cuenta_id);
    if (!cuenta) {
      throw new UnauthorizedError('Codigo OAuth invalido', [
        'cuenta no encontrada',
      ]);
    }
    return { cuenta, token: this.generarToken(cuenta) };
  }

  // --- Perfil (datos sin nada sensible) ---
  async obtenerPerfil(cuentaId) {
    const cuenta = await CuentaRepository.buscarPorId(cuentaId);
    if (!cuenta) {
      logger.warn('Perfil solicitado para cuenta inexistente', { cuentaId });
      throw new NotFoundError('Cuenta no encontrada', ['La cuenta no existe']);
    }
    return cuenta.toPublico();
  }
}

module.exports = new AuthService();
