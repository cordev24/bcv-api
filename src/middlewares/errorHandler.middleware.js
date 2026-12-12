Eimport fs from 'fs';
import path from 'path';

const logDir = path.resolve('logs');
const logFilePath = path.join(logDir, 'errors.log');

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;e
  let message = err.message || 'Error interno del servidor';
  let errors = null;

  // 1. Error de validación de Mongoose (required, min, max, enum, match, validate, runValidators)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Error de validación en los datos enviados';
    errors = Object.values(err.errors).map((campo) => ({
      campo: campo.path,
      mensaje: campo.message,
    }));
  }

  // 2. Error de conversión de tipo o formato de ObjectId inválido (ej. findById con ID mal formado)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Valor inválido para el campo '${err.path}': '${err.value}'`;
  }

  // 3. Error de clave duplicada en MongoDB (cuando un campo tiene unique: true)
  if (err.code === 11000) {
    statusCode = 409;
    const camposDuplicados = Object.keys(err.keyPattern || {});
    const valoresDuplicados = err.keyValue || {};
    message = `Ya existe un registro con ese valor duplicado en: ${camposDuplicados.join(', ')}`;
    errors = camposDuplicados.map((campo) => ({
      campo,
      valor: valoresDuplicados[campo],
      mensaje: `El valor '${valoresDuplicados[campo]}' ya está registrado`,
    }));
  }

  // Se guarda en archivo sin mostrarse en consola
  const lineaLog = `[${new Date().toISOString()}] [Error ${statusCode}] ${err.name || 'Error'}: ${message} | ${req.method} ${req.originalUrl}\n`;
  fs.mkdirSync(logDir, { recursive: true });
  fs.appendFileSync(logFilePath, lineaLog, 'utf8');

  // Respuesta JSON uniforme al cliente
  const respuesta = {
    ok: false,
    status: statusCode,
    message,
  };

  if (errors) {
    respuesta.errors = errors;
  }

  res.status(statusCode).json(respuesta);
};

export default errorHandler;