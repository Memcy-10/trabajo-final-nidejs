// src/models/Telefono.js
// Modelo de dominio Telefono. Campos privados + setters que validan.
const { TIPOS_TELEFONO, LONGITUDES } = require('../utils/validators');

class Telefono {
  #id;

  #usuarioId;

  #numero;

  #tipo;

  #activo;

  constructor({
    id = null,
    usuarioId = null,
    numero = '',
    tipo = 'Otro',
    activo = true,
  } = {}) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    if (valor === null || valor === undefined) {
      this.#id = null;
      return;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new Error('Telefono.id debe ser un entero positivo');
    }
    this.#id = numero;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set usuarioId(valor) {
    if (valor === null || valor === undefined) {
      this.#usuarioId = null;
      return;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new Error('Telefono.usuarioId debe ser un entero positivo');
    }
    this.#usuarioId = numero;
  }

  get numero() {
    return this.#numero;
  }

  set numero(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.telefonoNumero) {
      throw new Error(`Telefono.numero no debe superar ${LONGITUDES.telefonoNumero} caracteres`);
    }
    this.#numero = limpio;
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(valor) {
    if (!TIPOS_TELEFONO.includes(valor)) {
      throw new Error(`Telefono.tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
    }
    this.#tipo = valor;
  }

  get activo() {
    return this.#activo;
  }

  set activo(valor) {
    this.#activo = Boolean(valor);
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Telefono({
      id: fila.id,
      usuarioId: fila.usuario_id,
      numero: fila.numero,
      tipo: fila.tipo,
      activo: fila.activo,
    });
  }

  toJSON() {
    return {
      id: this.#id,
      usuario_id: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo,
    };
  }
}

module.exports = Telefono;
