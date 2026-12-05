const express = require('express');
const router = express.Rgiouter();
const historicoRoutes = require('./routes/historico');

// Base de datos temporal en memoria con tasas BCV de los últimos 3 meses
// (Si el proyecto usa una base de datos real como MongoDB o MySQL, esto se reemplaza por la consulta)
const historicoTasas = [
  { fecha: '2026-09-10', bs_dolar: 42.15, bs_euro: 46.80 },
  { fecha: '2026-09-25', bs_dolar: 42.90, bs_euro: 47.45 },
  { fecha: '2026-10-10', bs_dolar: 43.60, bs_euro: 48.10 },
  { fecha: '2026-10-25', bs_dolar: 44.35, bs_euro: 48.95 },
  { fecha: '2026-11-10', bs_dolar: 45.20, bs_euro: 49.70 },
  { fecha: '2026-11-25', bs_dolar: 46.10, bs_euro: 50.60 },
  { fecha: '2026-12-04', bs_dolar: 46.85, bs_euro: 51.30 }
];

// Función auxiliar para calcular la fecha exacta de hace 3 meses
function obtenerFechaHaceTresMeses() {
  const fecha = new Date();
  fecha.setMonth(fecha.getMonth() - 3);
  return fecha;
}

// 1. GET / -> Consultar el histórico de los últimos 3 meses
// Ejemplo de uso: /api/historico  o  /api/historico?moneda=dolar
router.get('/', (req, res) => {
  const { moneda } = req.query; // Filtro opcional (?moneda=dolar o ?moneda=euro)
  const fechaLimite = obtenerFechaHaceTresMeses();

  // Filtramos solo los registros de los últimos 3 meses
  const ultimosTresMeses = historicoTasas.filter(registro => {
    const fechaRegistro = new Date(registro.fecha);
    return fechaRegistro >= fechaLimite;
  });

  // Si el usuario pidió solo una moneda específica
  if (moneda === 'dolar') {
    const soloDolar = ultimosTresMeses.map(r => ({
      fecha: r.fecha,
      bs_dolar: r.bs_dolar
    }));
    return res.json({
      periodo: 'Últimos 3 meses',
      moneda: 'Bs - Dólar (BCV)',
      total_registros: soloDolar.length,
      datos: soloDolar
    });
  }

  if (moneda === 'euro') {
    const soloEuro = ultimosTresMeses.map(r => ({
      fecha: r.fecha,
      bs_euro: r.bs_euro
    }));
    return res.json({
      periodo: 'Últimos 3 meses',
      moneda: 'Bs - Euro (BCV)',
      total_registros: soloEuro.length,
      datos: soloEuro
    });
  }

  // Si no filtró moneda, devolvemos ambas tasas
  res.json({
    periodo: 'Últimos 3 meses',
    moneda: 'Bs - Dólar y Bs - Euro (BCV)',
    total_registros: ultimosTresMeses.length,
    datos: ultimosTresMeses
  });
});

// 2. POST / -> Agregar una nueva tasa diaria al histórico
router.post('/', (req, res) => {
  const { fecha, bs_dolar, bs_euro } = req.body;

  if (!fecha || !bs_dolar || !bs_euro) {
    return res.status(400).json({
      error: 'Debes enviar fecha (YYYY-MM-DD), bs_dolar y bs_euro.'
    });
  }

  const nuevoRegistro = {
    fecha,
    bs_dolar: Number(bs_dolar),
    bs_euro: Number(bs_euro)
  };

  historicoTasas.push(nuevoRegistro);

  res.status(201).json({
    mensaje: 'Tasa agregada al histórico correctamente',
    registro: nuevoRegistro
  });
});

module.exports = router;