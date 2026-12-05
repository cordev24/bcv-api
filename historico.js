const express = require('express');
const router = express.Router();

// Datos de ejemplo (simulación de registros de los últimos 3 meses)
let historicoTasas = [
    { id: 1, fecha: '2026-09-01', bs_dolar: 42.10, bs_euro: 45.89 },
    { id: 2, fecha: '2026-09-15', bs_dolar: 42.85, bs_euro: 47.14 },
    { id: 3, fecha: '2026-10-01', bs_dolar: 43.50, bs_euro: 46.98 },
    { id: 4, fecha: '2026-10-15', bs_dolar: 44.20, bs_euro: 47.29 },
    { id: 5, fecha: '2026-11-01', bs_dolar: 45.10, bs_euro: 48.71 },
    { id: 6, fecha: '2026-11-15', bs_dolar: 45.90, bs_euro: 48.65 },
    { id: 7, fecha: '2026-11-29', bs_dolar: 46.40, bs_euro: 48.72 }
];

// 1. GET: Obtener el histórico de los últimos 3 meses (con filtros opcionales)
// Ejemplos de uso:
// /api/historico
// /api/historico?moneda=bs_dolar
// /api/historico?moneda=bs_euro
// /api/historico?desde=2026-10-01&hasta=2026-11-30
router.get('/', (req, res) => {
    const { moneda, desde, hasta } = req.query;

    // Calcular fecha límite de hace 3 meses automáticamente
    const fechaLimite = new Date();
    fechaLimite.setMonth(fechaLimite.getMonth() - 3);

    // Filtrar registros dentro de los últimos 3 meses
    let resultado = historicoTasas.filter(registro => {
        const fechaReg = new Date(registro.fecha);
        return fechaReg >= fechaLimite;
    });

    // Filtro opcional por rango de fechas
    if (desde) {
        resultado = resultado.filter(r => r.fecha >= desde);
    }
    if (hasta) {
        resultado = resultado.filter(r => r.fecha <= hasta);
    }

    // Filtro opcional para devolver solo una divisa específica
    if (moneda === 'bs_dolar' || moneda === 'bs_euro') {
        resultado = resultado.map(r => ({
            fecha: r.fecha,
            [moneda]: r[moneda]
        }));
    }

    res.json({
        total_registros: resultado.length,
        periodo: 'Últimos 3 meses',
        datos: resultado
    });
});

// 2. POST: Registrar una nueva tasa en el histórico
router.post('/', (req, res) => {
    const { fecha, bs_dolar, bs_euro } = req.body;

    if (!fecha || !bs_dolar || !bs_euro) {
        return res.status(400).json({
            error: 'Faltan datos obligatorios: fecha, bs_dolar y bs_euro.'
        });
    }

    const nuevoRegistro = {
        id: historicoTasas.length + 1,
        fecha,
        bs_dolar: Number(bs_dolar),
        bs_euro: Number(bs_euro)
    };

    historicoTasas.push(nuevoRegistro);

    res.status(201).json({
        mensaje: 'Tasa registrada en el histórico correctamente',
        registro: nuevoRegistro
    });
});

module.exports = router;