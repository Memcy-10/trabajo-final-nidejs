// src/models/RedSocial.js
// Modelo de dominio RedSocial. Campos privados + setters que validan.
const { LONGITUDES } = require('../utils/validators');

class RedSocial {
  #id;

  #nombre;

  constructor({ id = null, nombre = '' } = {}) {
    this.id = id;
    this.nombre = nombre;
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
      throw new Error('RedSocial.id debe ser un entero positivo');
    }
    this.#id = numero;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.redSocialNombre) {
      throw new Error(`RedSocial.nombre no debe superar ${LONGITUDES.redSocialNombre} caracteres`);
    }
    this.#nombre = limpio;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new RedSocial({
      id: fila.id,
      nombre: fila.nombre,
    });
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
    };
  }
}

module.exports = RedSocial;
