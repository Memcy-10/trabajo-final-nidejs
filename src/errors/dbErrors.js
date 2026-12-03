// src/errors/dbErrors.js
// Mapeo centralizado de errores de PostgreSQL a errores de aplicacion.
// Lo usan los repositorios (capa que conoce SQL) para no filtrar codigos
// tecnicos al cliente.
//   23505 (unique_violation)      -> 409
//   23503 (foreign_key_violation) -> 400 en INSERT/UPDATE, 409 en DELETE
const { ValidationError, ConflictError } = require('./AppError');

function mapearErrorPostgres(err, operacion = 'SELECT') {
  if (!err) {
    return null;
  }

  if (err.code === '23505') {
    return new ConflictError('Registro duplicado', [
      'El registro ya existe (violacion de unicidad)',
    ]);
  }

  if (err.code === '23503') {
    const op = String(operacion).toUpperCase();
    if (op === 'DELETE') {
      return new ConflictError('No se puede eliminar el registro', [
        'El registro tiene datos relacionados',
      ]);
    }
    return new ValidationError(['referencia: alguno de los valores relacionados no existe']);
  }

  return null;
}

module.exports = { mapearErrorPostgres };
