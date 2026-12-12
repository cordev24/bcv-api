import LimitacionAcceso from '../models/LimitacionAcceso.js';

function obtenerDiaActual(){
  return new Date().toISOString().slice(0, 10); // Ej: "2026-12-10"
}

// Crear nueva limitación de acceso
export async function crearLimitacion(datos) {
  try {
    const nuevaLimitacion = await LimitacionAcceso.create(datos);
    return nuevaLimitacion;
  } catch (error) {
    throw new Error(Error al crear limitación de acceso: ${error.message});
  }
}

// Obtener todas las limitaciones
export async function obtenerLimitaciones(filtro = {}) {
  try {
    return await LimitacionAcceso.find(filtro);
  } catch (error) {
    throw new Error(Error al consultar limitaciones: ${error.message});
  }
}

// Obtener una limitación por ID
export async function obtenerLimitacionPorId(id) {
  try {
    return await LimitacionAcceso.findById(id);
  } catch (error) {
    throw new Error(Error al buscar limitación por ID: ${error.message});
  }
}

// Actualizar limitación por ID
export async function actualizarLimitacion(id, datos) {
  try {
    return await LimitacionAcceso.findByIdAndUpdate(id, datos, {
      new: true,
      runValidators: true,
    });
  } catch (error) {
    throw new Error(Error al actualizar limitación: ${error.message});
  }
}

// Eliminar limitación por ID
export async function eliminarLimitacion(id) {
  try {
    return await LimitacionAcceso.findByIdAndDelete(id);
  } catch (error) {
    throw new Error(Error al eliminar limitación: ${error.message});
  }
}

// Lógica principal: evaluar y registrar un acceso según clave/tipo
export async function evaluarYRegistrarAcceso({ clave, tipo = 'usuario', monto = 0 }) {
  try {
    const ahora = new Date();
    const hoy = obtenerDiaActual();

    let limitacion = await LimitacionAcceso.findOne({ clave, tipo });

    // Si no existe registro previo, se crea con los valores por defecto del esquema
    if (!limitacion) {
      limitacion = await LimitacionAcceso.create({
        clave,
        tipo,
        fechaVentana: ahora,
        fechaDia: hoy,
        solicitudesActuales: 0,
        montoAcumuladoDia: 0,
      });
    }

    if (!limitacion.activo) {
      return { permitido: false, motivo: 'La regla de acceso está inactiva', limitacion };
    }

    // Verificar si está bloqueado temporalmente
    if (limitacion.bloqueado) {
      if (limitacion.bloqueadoHasta && ahora < new Date(limitacion.bloqueadoHasta)) {
        return {
          permitido: false,
          motivo: 'Acceso bloqueado temporalmente',
          limitacion,
        };
      }
      // Si ya expiró el bloqueo, desbloquear
      limitacion.bloqueado = false;
      limitacion.bloqueadoHasta = null;
    }

    // Reiniciar contador diario si cambió el día
    if (limitacion.fechaDia !== hoy) {
      limitacion.fechaDia = hoy;
      limitacion.montoAcumuladoDia = 0;
    }

    // Reiniciar ventana de tiempo si ya pasó ventanaSegundos
    const segundosTranscurridos = (ahora.getTime() - new Date(limitacion.fechaVentana).getTime()) / 1000;
    if (segundosTranscurridos >= limitacion.ventanaSegundos) {
      limitacion.fechaVentana = ahora;
      limitacion.solicitudesActuales = 0;
    }

    // Validar límite de solicitudes en la ventana
    if (limitacion.solicitudesActuales + 1 > limitacion.maxSolicitudes) {
      limitacion.bloqueado = true;
      limitacion.bloqueadoHasta = new Date(ahora.getTime() + limitacion.ventanaSegundos * 1000);
      await limitacion.save();

      return {
        permitido: false,
        motivo: 'Límite máximo de solicitudes alcanzado',
        limitacion,
      };
    }

    // Validar monto máximo diario (si está configurado)
    const montoNumerico = Number(monto) || 0;
    if (
      limitacion.montoMaximoDiario !== null &&
      limitacion.montoAcumuladoDia + montoNumerico > limitacion.montoMaximoDiario
    ) {
      return {
        permitido: false,
        motivo: 'Monto máximo diario excedido',
        limitacion,
      };
    }

    // Registrar acceso válido
    limitacion.solicitudesActuales += 1;
    limitacion.montoAcumuladoDia += montoNumerico;
    await limitacion.save();

    return {
      permitido: true,
      motivo: 'Acceso permitido',
      limitacion,
    };
  } catch (error) {
    throw new Error(Error al evaluar acceso: ${error.message});
  }
}