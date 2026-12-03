'use strict';

// Modelo de dominio de la cuenta.
// Encapsula los datos de la tabla authentication.cuenta con campos privados (#)
// y getters/setters validados. toJSON()/toPublico() NUNCA exponen el hash ni el
// salt de la contrasena.
class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #passwordSalt;
  #verificada;
  #creadoEn;

  constructor({
    id = null,
    correo,
    nombre = null,
    passwordHash = null,
    passwordSalt = null,
    verificada = false,
    creadoEn = null,
  } = {}) {
    this.id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.passwordHash = passwordHash;
    this.passwordSalt = passwordSalt;
    this.verificada = verificada;
    this.creadoEn = creadoEn;
  }

  get id() {
    return this.#id;
  }
  set id(valor) {
    if (valor === null || valor === undefined) {
      this.#id = null;
      return;
    }
    const n = Number(valor);
    if (!Number.isInteger(n) || n <= 0) {
      throw new TypeError('Cuenta.id debe ser un entero positivo');
    }
    this.#id = n;
  }

  get correo() {
    return this.#correo;
  }
  set correo(valor) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      throw new TypeError('Cuenta.correo es obligatorio');
    }
    this.#correo = valor.trim().toLowerCase();
  }

  get nombre() {
    return this.#nombre;
  }
  set nombre(valor) {
    this.#nombre = valor === null || valor === undefined ? null : String(valor);
  }

  get passwordHash() {
    return this.#passwordHash;
  }
  set passwordHash(valor) {
    this.#passwordHash = valor === undefined ? null : valor;
  }

  get passwordSalt() {
    return this.#passwordSalt;
  }
  set passwordSalt(valor) {
    this.#passwordSalt = valor === undefined ? null : valor;
  }

  get verificada() {
    return this.#verificada;
  }
  set verificada(valor) {
    this.#verificada = Boolean(valor);
  }

  get creadoEn() {
    return this.#creadoEn;
  }
  set creadoEn(valor) {
    this.#creadoEn = valor === undefined ? null : valor;
  }

  // Mapea una fila snake_case de la BD a una instancia del modelo.
  static desdeFila(fila) {
    if (!fila) return null;
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      passwordSalt: fila.password_salt,
      verificada: fila.verificada,
      creadoEn: fila.creado_en,
    });
  }

  // Representacion publica: sin hash ni salt.
  toPublico() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
      creadoEn: this.#creadoEn,
    };
  }

  toJSON() {
    return this.toPublico();
  }
}

module.exports = Cuenta;
