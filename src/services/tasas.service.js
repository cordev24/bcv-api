// importamos el modelo
import HistoricoOperacionBcv from "../models/HistoricoOperacionBcv.js";


//Traer la última tasa de cada moneda (USD, EUR, etc.)
export const obtenerTasasActuales = async () => {
  const tasas = await HistoricoOperacionBcv.aggregate([
    { $sort: { fecha: -1 } },
    {
      $group: {
        _id: "$moneda",
        tasa: { $first: "$$ROOT" },
      },
    },
    { $replaceRoot: { newRoot: "$tasa" } },
  ]);

  return tasas;
};

//Traer la última tasa de una sola moneda
export const obtenerTasaPorMoneda = async (moneda) => {
  const codigo = moneda.toUpperCase();
  const tasa = await HistoricoOperacionBcv.findOne({ moneda: codigo }).sort({
    fecha: -1,
  });

  return tasa;
};

//Consultar el histórico con filtros
export const obtenerHistoricoTasas = async ({ moneda, desde, hasta } = {}) => {
  const filtro = {};

  if (moneda) {
    filtro.moneda = moneda.toUpperCase();
  }

  if (desde || hasta) {
    filtro.fecha = {};
    if (desde) filtro.fecha.$gte = new Date(desde);
    if (hasta) filtro.fecha.$lte = new Date(hasta);
  }

  const historico = await HistoricoOperacionBcv.find(filtro).sort({
    fecha: -1,
  });

  return historico;
};

//Guardar una nueva tasa
export const registrarTasa = async (datosTasa) => {
  const nuevaTasa = new HistoricoOperacionBcv(datosTasa);
  return await nuevaTasa.save();
};