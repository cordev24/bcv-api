import mongoose from 'mongoose';

const limitacionAccesoSchema = new mongoose.Schema(
  {
    clave: {
      type: String,
      required: [true, 'La clave es obligatoria'],
      trim: true,
      unique: true,
    },
    tipo: {
      type: String,
      enum: {
        values: ['usuario', 'ip', 'rol', 'api_key', 'global'],
        message: '{VALUE} no es un tipo válido',
      },
      default: 'usuario',
    },
    maxSolicitudes: {
      type: Number,
      default: 60,
      min: [0, 'El máximo de solicitudes no puede ser menor que 0'],
    },
    ventanaSegundos: {
      type: Number,
      default: 60,
      min: [1, 'La ventana de tiempo debe ser de al menos 1 segundo'],
    },
    solicitudesActuales: {
      type: Number,
      default: 0,
      min: [0, 'Las solicitudes actuales no pueden ser menores que 0'],
    },
    montoMaximoDiario: {
      type: Number,
      default: null,
      min: [0, 'El monto máximo diario no puede ser menor que 0'],
    },
    montoAcumuladoDia: {
      type: Number,
      default: 0,
      min: [0, 'El monto acumulado del día no puede ser menor que 0'],
    },
    fechaVentana: {
      type: Date,
      default: Date.now,
    },
    fechaDia: {
      type: String,
      default: null,
      trim: true,
    },
    bloqueado: {
      type: Boolean,
      default: false,
    },
    bloqueadoHasta: {
      type: Date,
      default: null,
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const LimitacionAcceso = mongoose.model('LimitacionAcceso', limitacionAccesoSchema);

export default LimitacionAcceso;
