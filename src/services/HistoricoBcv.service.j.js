import HistoricoBcv from '../models/historicoBcv.model.js';

function normalizarFechaInicio(fechaStr) {
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) {
    const err = new Error('Invalid date: ${fechaStr}');
    err.statusCode = 400;
    throw err;
  }
  fecha.setUTCHours(0, 0, 0, 0);
  return fecha;
}

function normalizarFechaFin(fechaStr) {
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) {
    const err = new Error('Fecha inválida: ${fechaStr}');
    err.statusCode = 400;
    throw err;
  }
  fecha.setUTCHours(23, 59, 59, 999);
  return fecha;
}

export async function obtenerHistoricoBcv({ desde, hasta, limit = 30, page = 1 } = {}) {
  const filtro = {};

  if (desde || hasta) {
    filtro.fecha = {};
    if (desde) filtro.fecha.$gte = normalizarFechaInicio(desde);
    if (hasta) filtro.fecha.$lte = normalizarFechaFin(hasta);

    if (filtro.fecha.$gte && filtro.fecha.$lte && filtro.fecha.$gte > filtro.fecha.$lte) {
      const err = new Error('La fecha "desde" no puede ser mayor que "hasta"');
      err.statusCode = 400;
      throw err;
    }
  }

  const limiteSeguro = Math.min(Math.max(Number(limit) || 30, 1), 365);
  const paginaSegura = Math.max(Number(page) || 1, 1);
  const skip = (paginaSegura - 1) * limiteSeguro;

  const [registros, total] = await Promise.all([
    HistoricoBcv.find(filtro).sort({ fecha: -1 }).skip(skip).limit(limiteSeguro).lean(),
    HistoricoBcv.countDocuments(filtro),
  ]);

  // Calcular variación respecto al registro cronológicamente anterior
  const cronologico = [...registros].reverse();
  const conVariacionAsc = cronologico.map((item, idx) => {
    if (idx === 0) return { ...item, variacionPorcentual: null };
    const anterior = cronologico[idx - 1].tasa;
    const variacion = anterior ? Number((((item.tasa - anterior) / anterior) * 100).toFixed(4)) : null;
    return { ...item, variacionPorcentual: variacion };
  });

  const data = conVariacionAsc.reverse();

  return {
    data,
    meta: {
      total,
      page: paginaSegura,
      limit: limiteSeguro,
      totalPages: Math.ceil(total / limiteSeguro) || 1,
    },
  };
}

export async function obtenerTasaPorFecha(fechaStr) {
  const inicio = normalizarFechaInicio(fechaStr);
  const fin = normalizarFechaFin(fechaStr);

  const registro = await HistoricoBcv.findOne({
    fecha: { $gte: inicio, $lte: fin },
  }).lean();

  if (!registro) {
    const err = new Error('No existe registro del BCV para la fecha solicitada');
    err.statusCode = 404;
    throw err;
  }

  return registro;
}

export async function registrarTasaBcv({ fecha, tasa, fuente = 'BCV' }) {
  const fechaNormalizada = normalizarFechaInicio(fecha);
  const tasaNumerica = Number(tasa);

  if (!Number.isFinite(tasaNumerica) || tasaNumerica <= 0) {
    const err = new Error('La tasa debe ser un número positivo mayor que cero');
    err.statusCode = 400;
    throw err;
  }

  const actualizado = await HistoricoBcv.findOneAndUpdate(
    { fecha: fechaNormalizada },
    { $set: { fecha: fechaNormalizada, tasa: tasaNumerica, fuente } },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  return actualizado;
}