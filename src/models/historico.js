const mongoose = require('mongoose');

const historicoSchema = new mongoose.Schema(
  {
    moneda: {
      type: String,
      required: true,
      enum: ['USD', 'EUR'], // Dólar y Euro BCV
      uppercase: true,
      trim: true
    },
    tasa: {
      type: Number,
      required: true
    },
    fechaValor: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true // Guarda automáticamente cuándo se creó/actualizó el registro
  }
);

// Índice único para no repetir la misma moneda en la misma fechaValor
historicoSchema.index({ moneda: 1, fechaValor: 1 }, { unique: true });

module.exports = mongoose.model('Historico', historicoSchema);