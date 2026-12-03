// src/models/Usuario.js
// Modelo de dominio Persona. Usa campos privados (#) y getters/setters que
// VALIDAN. No conoce req/res (eso es de controladores). La edad y el estado
// NO se reciben del cliente: la edad se calcula y el estado se controla aqui.
const { calcularEdad, LONGITUDES } = require('../utils/validators');

class Usuario {
  #id;

  #nombre;

  #apellido;

  #fechaNacimiento;

  #ciudad;

  #estado;

  constructor({
    id = null,
    nombre = '',
    apellido = '',
    fechaNacimiento = null,
    ciudad = '',
    estado = 1,
  } = {}) {
    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
    this.estado = estado;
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
      throw new Error('Usuario.id debe ser un entero positivo');
    }
    this.#id = numero;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.nombre) {
      throw new Error(`Usuario.nombre no debe superar ${LONGITUDES.nombre} caracteres`);
    }
    this.#nombre = limpio;
  }

  get apellido() {
    return this.#apellido;
  }

  set apellido(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.apellido) {
      throw new Error(`Usuario.apellido no debe superar ${LONGITUDES.apellido} caracteres`);
    }
    this.#apellido = limpio;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  set fechaNacimiento(valor) {
    if (!valor) {
      this.#fechaNacimiento = null;
      return;
    }
    // postgres puede devolver un Date; normalizamos siempre a 'YYYY-MM-DD'.
    if (valor instanceof Date) {
      this.#fechaNacimiento = valor.toISOString().slice(0, 10);
      return;
    }
    this.#fechaNacimiento = String(valor).slice(0, 10);
  }

  get ciudad() {
    return this.#ciudad;
  }

  set ciudad(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.ciudad) {
      throw new Error(`Usuario.ciudad no debe superar ${LONGITUDES.ciudad} caracteres`);
    }
    this.#ciudad = limpio;
  }

  get estado() {
    return this.#estado;
  }

  set estado(valor) {
    const numero = Number(valor);
    if (numero !== 0 && numero !== 1) {
      throw new Error('Usuario.estado debe ser 0 (inactivo) o 1 (activo)');
    }
    this.#estado = numero;
  }

  // La edad se calcula en el servidor a partir de fecha_nacimiento.
  calcularEdad() {
    return calcularEdad(this.#fechaNacimiento);
  }

  // Mapea una fila SQL a una instancia del modelo (mapeo explicito).
  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Usuario({
      id: fila.id,
      nombre: fila.nombre,
      apellido: fila.apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      ciudad: fila.ciudad,
      estado: fila.estado,
    });
  }

  // Expone solo datos publicos.
  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      fecha_nacimiento: this.#fechaNacimiento,
      ciudad: this.#ciudad,
      edad: this.calcularEdad(),
      estado: this.#estado,
    };
  }
}

module.exports = Usuario;
