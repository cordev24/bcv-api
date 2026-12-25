function errorHandler(err, req, res, next) {
    let codigo = err.status || err.statusCode || 500;
    let mensaje = err.message || 'Error interno del servidor';
  
    if (err.name === 'ValidationError') {
      codigo = 400;
      mensaje = 'Los datos enviados no son válidos';
    }
  
    if (err.name === 'CastError') {
      codigo = 400;
      mensaje = 'El formato del dato o ID es incorrecto';
    }
  
    if (err.code === 11000) {
      codigo = 400;
      mensaje = 'El registro ya existe en la base de datos';
    }
  
    console.error('Error detectado:', err.message);
  
    return res.status(codigo).json({
      ok: false,
      codigo: codigo,
      mensaje: mensaje
    });
  }
  
  export default errorHandler;