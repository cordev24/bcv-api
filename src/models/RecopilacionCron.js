import mongoose from "mongoose";

const recopilacionCronSchema = new mongoose.Schema({

  // Guarda la fecha y hora exacta de la última recopilación o actualización exitosa
  ultima_fecha_cargada: Date,
  
  // Indica cuántos registros nuevos o actualizados se añadieron en esa ejecución
  registros_anexados: Number,
 
  // Almacena la programación o expresión cron (ej. cuándo corre en la mañana y en la tarde)
  intervalo_cron: String

});

export default mongoose.model("RecopilacionCron", recopilacionCronSchema);