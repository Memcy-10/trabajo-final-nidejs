'use strict';

// Modelo de dominio del codigo de verificacion.
// tipo: 'codigo' (numerico, TTL corto) o 'enlace' (token, TTL largo).
// Solo se persiste `codigo_hash`; el valor en claro jamas toca la base de datos.
class CodigoVerificacion {
  #id;
  #cuentaId;
  #codigoHash;
  #tipo;
  #expiraEn;
  #usado;
  #intentos;
  #creadoEn;

  constructor({
    id = null,
    cuentaId,
    codigoHash,
    tipo = 'codigo',
    expiraEn,
    usado = false,
    intentos = 0,
    creadoEn = null,
  } = {}) {
    this.id = id;
    this.cuentaId = cuentaId;
    this.codigoHash = codigoHash;
    this.tipo = tipo;
    this.expiraEn = expiraEn;
    this.usado = usado;
    this.intentos = intentos;
    this.creadoEn = creadoEn;
  }

  get id() {
    return this.#id;
  }
  set id(valor) {
    this.#id =
      valor === null || valor === undefined ? null : Number(valor);
  }

  get cuentaId() {
    return this.#cuentaId;
  }
  set cuentaId(valor) {
    const n = Number(valor);
    if (!Number.isInteger(n) || n <= 0) {
      throw new TypeError('CodigoVerificacion.cuentaId debe ser entero positivo');
    }
    this.#cuentaId = n;
  }

  get codigoHash() {
    return this.#codigoHash;
  }
  set codigoHash(valor) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      throw new TypeError('CodigoVerificacion.codigoHash es obligatorio');
    }
    this.#codigoHash = valor;
  }

  get tipo() {
    return this.#tipo;
  }
  set tipo(valor) {
    if (valor !== 'codigo' && valor !== 'enlace') {
      throw new TypeError("CodigoVerificacion.tipo debe ser 'codigo' o 'enlace'");
    }
    this.#tipo = valor;
  }

  get expiraEn() {
    return this.#expiraEn;
  }
  set expiraEn(valor) {
    this.#expiraEn = valor;
  }

  get usado() {
    return this.#usado;
  }
  set usado(valor) {
    this.#usado = Boolean(valor);
  }

  get intentos() {
    return this.#intentos;
  }
  set intentos(valor) {
    this.#intentos = Number(valor) || 0;
  }

  get creadoEn() {
    return this.#creadoEn;
  }
  set creadoEn(valor) {
    this.#creadoEn = valor === undefined ? null : valor;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new CodigoVerificacion({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      codigoHash: fila.codigo_hash,
      tipo: fila.tipo,
      expiraEn: fila.expira_en,
      usado: fila.usado,
      intentos: fila.intentos,
      creadoEn: fila.creado_en,
    });
  }

  // Nunca expone codigo_hash.
  toPublico() {
    return {
      id: this.#id,
      cuentaId: this.#cuentaId,
      tipo: this.#tipo,
      expiraEn: this.#expiraEn,
      usado: this.#usado,
      intentos: this.#intentos,
    };
  }

  toJSON() {
    return this.toPublico();
  }
}

module.exports = CodigoVerificacion;
