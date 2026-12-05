import mongoose from "mongoose";
const recopilacionCronSchema = new mongoose.Schema({
  ultima_fecha_cargada: Date,
  fecha_hoy: Date,
  espacio_muerto: {
    desde: Date,
    hasta: Date
  },
  monedas_actualizadas: [String],
  registros_anexados: Number,
  estado: String,
  intervalo_cron: String

});