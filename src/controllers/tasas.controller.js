// Importar el servicio
import * as tasasService from "../services/tasas.service.js";

//Responder cuando piden todas las tasas de hoy

// GET /api/tasas - Devuelve las tasas actuales del BCV (USD y EUR a Bs)
export const getTasasActuales = async (req, res, next) => {
  try {
    const tasas = await tasasService.obtenerTasasActuales();

    if (!tasas || tasas.length === 0) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se encontraron tasas registradas en la base de datos.",
      });
    }

    res.status(200).json({
      ok: true,
      data: tasas,
    });
  } catch (error) {
    next(error);
  }
};

//Responder cuando piden una sola moneda (ej: USD)

// GET /api/tasas/:moneda - Devuelve la tasa más reciente de una moneda específica
export const getTasaPorMoneda = async (req, res, next) => {
  try {
    const { moneda } = req.params;
    const tasa = await tasasService.obtenerTasaPorMoneda(moneda);

    if (!tasa) {
      return res.status(404).json({
        ok: false,
        mensaje: `No se encontró tasa registrada para la moneda ${moneda.toUpperCase()}.`,
      });
    }

    res.status(200).json({
      ok: true,
      data: tasa,
    });
  } catch (error) {
    next(error);
  }
};

// Responder cuando buscan por rango de fechas o moneda
// GET /api/tasas/historico/:moneda/:desde/:hasta - Devuelve el histórico de tasas en un rango de fechas
export const getHistoricoTasas = async (req, res, next) => {
  try {
    const { moneda, desde, hasta } = req.params;
    const historico = await tasasService.obtenerHistoricoTasas({
      moneda,
      desde,
      hasta,
    });

    res.status(200).json({
      ok: true,
      data: historico,
    });
  } catch (error) {
    next(error);
  }
};
