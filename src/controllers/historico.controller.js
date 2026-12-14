const historicoService = require('../services/historico.service');

const getHistorico = async (req, res) => {
  try {
    const { moneda } = req.query; // Ej: /api/historico?moneda=USD o EUR
    const datos = await historicoService.obtenerUltimosTresMeses(moneda);

    res.status(200).json({
      periodo: 'Últimos 3 meses',
      moneda: moneda ? moneda.toUpperCase() : 'USD y EUR',
      total_registros: datos.length,
      datos
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al consultar el histórico de tasas',
      detalle: error.message
    });
  }
};

const postHistorico = async (req, res) => {
  try {
    const { moneda, tasa, fechaValor } = req.body;

    if (!moneda || !tasa || !fechaValor) {
      return res.status(400).json({
        error: 'Debes enviar moneda (USD o EUR), tasa y fechaValor (YYYY-MM-DD)'
      });
    }

    const registro = await historicoService.registrarTasa({
      moneda,
      tasa,
      fechaValor
    });

    res.status(201).json({
      mensaje: 'Tasa registrada en el histórico correctamente',
      registro
    });
  } catch (error) {
    // Error 11000 de MongoDB indica registro duplicado por el índice único
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Ya existe una tasa registrada para esa moneda en esa fecha'
      });
    }
    res.status(500).json({
      error: 'Error al registrar la tasa',
      detalle: error.message
    });
  }
};

module.exports = {
  getHistorico,
  postHistorico
};