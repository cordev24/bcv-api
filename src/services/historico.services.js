const Historico = require('../models/HistoricoOperacionBcv.js');

// Consultar el histórico de los últimos 3 meses (opcionalmente filtrado por moneda)
const obtenerUltimosTresMeses = async (moneda) => {
  const fechaLimite = new Date();
  fechaLimite.setMonth(fechaLimite.getMonth() - 3);

  const filtro = {
    fechaValor: { $gte: fechaLimite }
  };

  if (moneda) {
    filtro.moneda = moneda.toUpperCase();
  }

  return await Historico.find(filtro).sort({ fechaValor: -1 });
};

// Guardar o actualizar una tasa en el histórico
const registrarTasa = async ({ moneda, tasa, fechaValor }) => {
  const nuevoRegistro = new Historico({
    moneda,
    tasa,
    fechaValor: new Date(fechaValor)
  });

  return await nuevoRegistro.save();
};

module.exports = {
  obtenerUltimosTresMeses,
  registrarTasa
};