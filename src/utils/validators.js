// src/utils/validators.js
// Validadores reutilizables. Se implementan como una clase `Validador`
// que ACUMULA errores por campo, para poder devolver todos los fallos a la
// vez con el formato: "campo: motivo". Al final se llama finalizar() y, si
// hubo errores, se lanza un ValidationError (HTTP 400).
const { ValidationError } = require('../errors/AppError');

// Tipos de telefono permitidos (regla de negocio).
const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

// Longitudes maximas segun el esquema de base de datos.
const LONGITUDES = {
  nombre: 120,
  apellido: 120,
  ciudad: 120,
  redSocialNombre: 80,
  telefonoNumero: 20,
  urlPerfil: 255,
};

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^\+?\d{7,15}$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_URL = /^https?:\/\//i;

// Calcula la edad a partir de fecha_nacimiento (la edad NUNCA viene del cliente).
function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) {
    return null;
  }
  const nacimiento = fechaNacimiento instanceof Date
    ? fechaNacimiento
    : new Date(`${String(fechaNacimiento).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(nacimiento.getTime())) {
    return null;
  }
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - nacimiento.getUTCFullYear();
  const diferenciaMes = hoy.getUTCMonth() - nacimiento.getUTCMonth();
  if (diferenciaMes < 0 || (diferenciaMes === 0 && hoy.getUTCDate() < nacimiento.getUTCDate())) {
    edad -= 1;
  }
  return edad;
}

// Verifica que sea una fecha de calendario real (por ej. rechaza 2020-02-30).
function esFechaCalendarioValida(valor) {
  if (typeof valor !== 'string' || !REGEX_FECHA.test(valor)) {
    return false;
  }
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio
    && fecha.getUTCMonth() === mes - 1
    && fecha.getUTCDate() === dia
  );
}

function esCorreoValido(valor) {
  return typeof valor === 'string' && REGEX_CORREO.test(valor.trim().toLowerCase());
}

function esTelefonoValido(valor) {
  return typeof valor === 'string' && REGEX_TELEFONO.test(valor.trim());
}

function esUrlValida(valor) {
  return typeof valor === 'string' && REGEX_URL.test(valor.trim());
}

class Validador {
  constructor() {
    this.errores = [];
  }

  #fallo(campo, motivo) {
    this.errores.push(`${campo}: ${motivo}`);
    return null;
  }

  // Texto con trim y limite de longitud. Si es obligatorio y viene vacio falla.
  texto(valor, campo, { requerido = false, max = null } = {}) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      if (requerido) {
        return this.#fallo(campo, 'es obligatorio');
      }
      return null;
    }
    const limpio = String(valor).trim();
    if (max && limpio.length > max) {
      return this.#fallo(campo, `no debe superar ${max} caracteres`);
    }
    return limpio;
  }

  // Correo: formato valido, trim y minusculas.
  correo(valor, campo = 'correo', { requerido = false } = {}) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      if (requerido) {
        return this.#fallo(campo, 'es obligatorio');
      }
      return null;
    }
    const limpio = String(valor).trim().toLowerCase();
    if (!REGEX_CORREO.test(limpio)) {
      return this.#fallo(campo, 'formato de correo invalido');
    }
    return limpio;
  }

  // IDs de rutas/parametros: enteros positivos.
  enteroPositivo(valor, campo) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      return this.#fallo(campo, 'debe ser un entero positivo');
    }
    return numero;
  }

  // fecha_nacimiento: fecha real de calendario y no futura.
  fechaNacimiento(valor, campo = 'fecha_nacimiento', { requerido = false } = {}) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      if (requerido) {
        return this.#fallo(campo, 'es obligatoria');
      }
      return null;
    }
    const limpio = String(valor).trim();
    if (!esFechaCalendarioValida(limpio)) {
      return this.#fallo(campo, 'no es una fecha valida (use AAAA-MM-DD)');
    }
    const hoy = new Date();
    hoy.setUTCHours(0, 0, 0, 0);
    const fecha = new Date(`${limpio}T00:00:00Z`);
    if (fecha.getTime() > hoy.getTime()) {
      return this.#fallo(campo, 'no puede ser una fecha futura');
    }
    return limpio;
  }

  // Numero de telefono: 7 a 15 digitos con '+' inicial opcional.
  telefonoNumero(valor, campo = 'numero') {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      return this.#fallo(campo, 'es obligatorio');
    }
    const limpio = String(valor).trim();
    if (!REGEX_TELEFONO.test(limpio)) {
      return this.#fallo(campo, 'debe tener entre 7 y 15 digitos (con + opcional)');
    }
    return limpio;
  }

  // Tipo de telefono: debe estar dentro de la lista permitida.
  telefonoTipo(valor, campo = 'tipo') {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      return this.#fallo(campo, 'es obligatorio');
    }
    if (!TIPOS_TELEFONO.includes(valor)) {
      return this.#fallo(campo, `debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
    }
    return valor;
  }

  // URL de perfil social: debe iniciar con http:// o https://.
  url(valor, campo = 'url_perfil', { requerido = false } = {}) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      if (requerido) {
        return this.#fallo(campo, 'es obligatoria');
      }
      return null;
    }
    const limpio = String(valor).trim();
    if (!REGEX_URL.test(limpio)) {
      return this.#fallo(campo, 'debe iniciar con http:// o https://');
    }
    if (limpio.length > LONGITUDES.urlPerfil) {
      return this.#fallo(campo, `no debe superar ${LONGITUDES.urlPerfil} caracteres`);
    }
    return limpio;
  }

  // Booleano con valor por defecto (para activo).
  booleano(valor, campo, { porDefecto = true } = {}) {
    if (valor === undefined || valor === null) {
      return porDefecto;
    }
    if (typeof valor === 'boolean') {
      return valor;
    }
    return this.#fallo(campo, 'debe ser booleano (true/false)');
  }

  // Lanza ValidationError si se acumulo al menos un error.
  finalizar() {
    if (this.errores.length > 0) {
      throw new ValidationError(this.errores);
    }
  }
}

module.exports = {
  Validador,
  TIPOS_TELEFONO,
  LONGITUDES,
  calcularEdad,
  esFechaCalendarioValida,
  esCorreoValido,
  esTelefonoValido,
  esUrlValida,
};
