import Tasa from '../models/Tasa.js';

async function listarTasas(req, res) {
  try {
    const lista = await Tasa.find().sort({ fecha: -1 });
    return res.status(200).json({
      ok: true,
      data: lista
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al consultar las tasas',
      detalle: err.message
    });
  }
}

async function buscarTasa(req, res) {
  try {
    const { moneda } = req.params;
    const tasa = await Tasa.findOne({ moneda: moneda.toUpperCase() }).sort({ fecha: -1 });

    if (!tasa) {
      return res.status(404).json({
        ok: false,
        mensaje: 'No se encontró la moneda solicitada'
      });
    }

    return res.status(200).json({
      ok: true,
      data: tasa
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al buscar la tasa',
      detalle: err.message
    });
  }
}

async function guardarTasa(req, res) {
  try {
    const nuevaTasa = await Tasa.create(req.body);
    return res.status(201).json({
      ok: true,
      mensaje: 'Tasa registrada',
      data: nuevaTasa
    });
  } catch (err) {
    return res.status(400).json({
      ok: false,
      mensaje: 'No se pudo guardar la tasa',
      detalle: err.message
    });
  }
}

export default {
  listarTasas,
  buscarTasa,
  guardarTasa
};