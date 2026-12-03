'use strict';

const env = require('../config/env');
const logger = require('../utils/logger');
const cryptoUtil = require('../utils/crypto');
const LoginStrategy = require('./LoginStrategy');
const OAuthStateRepository = require('../repositories/OAuthStateRepository');
const CuentaRepository = require('../repositories/CuentaRepository');
const IdentidadProveedorRepository = require('../repositories/IdentidadProveedorRepository');
const {
  BadRequestError,
  UnauthorizedError,
  InternalError,
} = require('../errors/AppError');

// ============================================================================
// PATRON: STRATEGY (base para OAuth 2.0 Authorization Code)
// Archivo: src/strategies/OAuthStrategy.js
// Problema que resuelve: Google y Facebook comparten TODO el flujo OAuth
// (generar/validar `state` persistido en BD, intercambiar code por token,
// obtener perfil, resolver/crear la cuenta). Las subclases solo aportan los
// detalles del proveedor (endpoints, scopes, adaptador). Implementado a mano
// con `fetch` global; SIN passport.
// ============================================================================
class OAuthStrategy extends LoginStrategy {
  // ---- Detalles que cada proveedor debe aportar ----
  get urlAutorizacionBase() {
    throw new Error('OAuthStrategy.urlAutorizacionBase debe implementarse');
  }
  get clientId() {
    throw new Error('OAuthStrategy.clientId debe implementarse');
  }
  get clientSecret() {
    throw new Error('OAuthStrategy.clientSecret debe implementarse');
  }
  get redirectUri() {
    throw new Error('OAuthStrategy.redirectUri debe implementarse');
  }
  get scope() {
    throw new Error('OAuthStrategy.scope debe implementarse');
  }
  // eslint-disable-next-line no-unused-vars
  async intercambiarCodigo(_code) {
    throw new Error('OAuthStrategy.intercambiarCodigo debe implementarse');
  }
  // eslint-disable-next-line no-unused-vars
  async obtenerPerfil(_accessToken) {
    throw new Error('OAuthStrategy.obtenerPerfil debe implementarse');
  }
  // eslint-disable-next-line no-unused-vars
  adaptar(_perfil) {
    throw new Error('OAuthStrategy.adaptar debe implementarse');
  }

  // 1) Genera un state aleatorio, lo PERSISTE hasheado en BD y construye la URL
  //    de autorizacion del proveedor.
  async crearUrlAutorizacion() {
    const state = cryptoUtil.generarTokenEnlace();
    const expiraEn = new Date(
      Date.now() + env.OAUTH_STATE_TTL_MINUTES * 60000
    );
    await OAuthStateRepository.crear({
      stateHash: cryptoUtil.hashSha256(state),
      proveedor: this.proveedor,
      expiraEn,
    });

    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: this.scope,
      state,
    });
    return `${this.urlAutorizacionBase}?${params.toString()}`;
  }

  // 2) Callback: valida el state (single-use) y completa el flujo.
  async autenticar({ code, state }) {
    if (!code || !state) {
      throw new BadRequestError('Solicitud OAuth invalida', [
        'parametros code/state ausentes',
      ]);
    }

    const registro = await OAuthStateRepository.buscarPorHash(
      cryptoUtil.hashSha256(state)
    );
    if (!registro || registro.proveedor !== this.proveedor) {
      throw new UnauthorizedError('State OAuth invalido', [
        'state no reconocido',
      ]);
    }
    if (registro.usado) {
      throw new UnauthorizedError('State OAuth invalido', [
        'state ya utilizado',
      ]);
    }
    if (new Date(registro.expira_en).getTime() < Date.now()) {
      throw new UnauthorizedError('State OAuth expirado', ['state expirado']);
    }
    // Single-use.
    await OAuthStateRepository.marcarUsado(registro.state_hash);

    const accessToken = await this.intercambiarCodigo(code);
    const perfil = await this.obtenerPerfil(accessToken);
    const identidad = this.adaptar(perfil);

    if (!identidad.correo) {
      throw new BadRequestError('El proveedor no devolvio un correo', [
        'email ausente en el perfil del proveedor',
      ]);
    }

    return this.resolverCuenta(identidad);
  }

  // 3) Unicidad de cuenta por correo: enlaza la identidad del proveedor a la
  //    cuenta existente (anulando su contrasena si no estaba verificada) o crea
  //    una cuenta nueva verificada.
  async resolverCuenta(identidad) {
    const identidadExistente = await IdentidadProveedorRepository.buscarPorProveedorUid(
      identidad.proveedor,
      identidad.proveedorUid
    );
    if (identidadExistente) {
      return CuentaRepository.buscarPorId(identidadExistente.cuentaId);
    }

    let cuenta = await CuentaRepository.buscarPorCorreo(identidad.correo);
    if (cuenta) {
      if (!cuenta.verificada) {
        await CuentaRepository.anularPassword(cuenta.id);
      }
    } else {
      // Cuenta creada via proveedor: ya viene verificada (el proveedor confirmo
      // el correo) y sin contrasena.
      cuenta = await CuentaRepository.crear({
        correo: identidad.correo,
        nombre: identidad.nombre,
        passwordHash: null,
        passwordSalt: null,
        verificada: true,
      });
    }

    await IdentidadProveedorRepository.crear({
      cuentaId: cuenta.id,
      proveedor: identidad.proveedor,
      proveedorUid: identidad.proveedorUid,
    });

    return cuenta;
  }
}

// Helper compartido: peticion HTTP que devuelve JSON con manejo de errores.
async function fetchJson(url, opciones, proveedor) {
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch (err) {
    logger.error(`Fallo de red consultando ${proveedor}`, err);
    throw new InternalError('No se pudo contactar al proveedor OAuth', [
      `error de red con ${proveedor}`,
    ]);
  }
  if (!respuesta.ok) {
    const texto = await respuesta.text().catch(() => '');
    logger.error(`Respuesta no OK de ${proveedor}`, {
      status: respuesta.status,
      cuerpo: texto.slice(0, 300),
    });
    throw new UnauthorizedError('Autenticacion con proveedor fallida', [
      `respuesta invalida de ${proveedor}`,
    ]);
  }
  try {
    return await respuesta.json();
  } catch (_err) {
    throw new InternalError('Respuesta invalida del proveedor OAuth', [
      `JSON invalido de ${proveedor}`,
    ]);
  }
}

module.exports = OAuthStrategy;
module.exports.fetchJson = fetchJson;
