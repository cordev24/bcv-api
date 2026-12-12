import { historicoBcvService } from '../services/historicoBcv.service.js';

export const historicoBcvController = {
  // Algoritmo de consulta histórica delegada a historicoBcv.service.js
  async getHistorico(req, res, next) {
    try {
      const { desde, hasta, limit, page } = req.query;

      // 1. Delegar validación, filtro, paginación y cálculo al servicio
      const resultadoServicio = await historicoBcvService.obtenerHistorico({
        desde,
        hasta,
        limit,
        page,
      });

      // 2. Responder al cliente HTTP
      return res.status(200).json({
        ok: true,
        ...resultadoServicio,
      });
    } catch (error) {
      return next(error);
    }
  },

  // Algoritmo de consulta por fecha delegada a historicoBcv.service.js
  async getTasaPorFecha(req, res, next) {
    try {
      const { fecha } = req.params;

      // 1. Buscar tasa en el servicio
      const registro = await historicoBcvService.obtenerPorFecha(fecha);

      // 2. Responder al cliente HTTP
      return res.status(200).json({
        ok: true,
        data: registro,
      });
    } catch (error) {
      return next(error);
    }
  },

  // Algoritmo de registro/actualización delegada a historicoBcv.service.js
  async crearOActualizarTasa(req, res, next) {
    try {
      const { fecha, tasa, fuente } = req.body;

      // 1. Validar y guardar mediante el servicio
      const registroGuardado = await historicoBcvService.registrarTasa({
        fecha,
        tasa,
        fuente,
      });

      // 2. Responder con estado 201 Created
      return res.status(201).json({
        ok: true,
        data: registroGuardado,
      });
    } catch (error) {
      return next(error);
    }
  },
};