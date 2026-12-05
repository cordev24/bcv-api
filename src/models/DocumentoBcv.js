const mongoose = require(`mongoose`);
const documentoBCVSchema = new mongoose.Schema({
    fecha_solicitud: Date,
    fecha_ultima_actualizacion: Date,
    tipo_moneda: String,
    situacion_act: String,
    datos_obtenidos: [
        {
            fecha: String,
            tasa: Number
        }
    ],
    fuente: String,
    usuario_solicitante: String,
    Intervalo: String,
    Ultima_ejecucion: Date,
    registros_agregados: Number
});

module.exports = mongoose.model(`DocumentoBcv`, documentoBCVSchema);