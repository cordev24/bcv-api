import HistoricoBcv from '../models/HistoricoBcv.js';

async function obtenerTodos() {
  const registros = await HistoricoBcv.find().sort({ fecha: -1 });
  return registros;
}

async function obtenerPorMoneda(moneda) {
  const registros = await HistoricoBcv.find({ moneda: moneda.toUpperCase() }).sort({ fecha: -1 });
  return registros;
}

async function crearRegistro(datos) {
  const nuevoRegistro = new HistoricoBcv(datos);
  const guardado = await nuevoRegistro.save();
  return guardado;
}

export default {
  obtenerTodos,
  obtenerPorMoneda,
  crearRegistro
};