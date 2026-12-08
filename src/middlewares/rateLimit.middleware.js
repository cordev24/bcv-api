//Importaciones, configuración y el Pase VIP
import LimitacionAcceso from '../models/LimitacionAcceso.js';

export const rateLimitMiddleware = async (req, res, next) => {
  try {
    // 1. Pase VIP: si estamos en desarrollo, pasa directo sin contar
    if (process.env.NODE_ENV === 'development') {
      return next();
    }

    // 2. Leemos los límites del .env (con valores por defecto por seguridad)
    const maxSolicitudes = parseInt(process.env.RATE_LIMIT_MAX, 10) || 10;
    const ventanaMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000;

    // 3. Capturamos la IP del cliente
    const ip = req.ip || req.socket?.remoteAddress || 'desconocida';

    // consultar MongoDB, comparar las horas y decidir si la petición pasa o se frena.
    // 4. Consultamos si esta IP ya tiene un registro en MongoDB
    const ahora = Date.now();
    const registro = await LimitacionAcceso.findOne({ ip });

    // Caso A: Es su primera vez entrando
    if (!registro) {
      await LimitacionAcceso.create({
        ip,
        contador: 1,
        expiraEn: new Date(ahora + ventanaMs),
      });
      return next();
    }

    // Caso B: Ya pasó su minuto (la ventana expiró), reiniciamos el contador
    if (ahora > registro.expiraEn.getTime()) {
      registro.contador = 1;
      registro.expiraEn = new Date(ahora + ventanaMs);
      await registro.save();
      return next();
    }

    // Caso C: Está dentro del minuto y ya agotó sus solicitudes
    if (registro.contador >= maxSolicitudes) {
      const segundosRestantes = Math.ceil((registro.expiraEn.getTime() - ahora) / 1000);
      return res.status(429).json({
        error: 'Demasiadas solicitudes',
        mensaje: `Has alcanzado el límite de ${maxSolicitudes} solicitudes. Intenta de nuevo en ${segundosRestantes} segundos.`,
        reintentarEnSegundos: segundosRestantes,
      });
    }

    // Caso D: Está dentro del minuto y aún le quedan solicitudes
    registro.contador += 1;
    await registro.save();
    return next();

  } catch (error) {
    next(error);
  }
};
export default rateLimitMiddleware;