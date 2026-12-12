import {
  crearLimitacion,
  obtenerLimitaciones,
  obtenerLimitacionPorId,
  actualizarLimitacion,
  eliminarLimitacion,
  evaluarYRegistrarAcceso,
} from '../services/limitacionAccesoService.js';

// POST /api/limitaciones-acceso
export async function postCrearLimitacion(req, res) {
  try {
    const creada = await crearLimitacion(req.body);
    return res.status(201).json(creada);
  } catch (error) {
    return res.status(400).json({ mensaje: error.message });
  }
}

// GET /api/limitaciones-acceso
export async function getLimitaciones(req, res) {
  try {
    const lista = await obtenerLimitaciones();
    return res.status(200).json(lista);
  } catch (error) {
    return res.status(500).json({ mensaje: error.message });
  }
}

// GET /api/limitaciones-acceso/:id
export async function getLimitacionPorId(req, res) {
  try {
    const limitacion = await obtenerLimitacionPorId(req.params.id);
    if (!limitacion) {
      return res.status(404).json({ mensaje: 'Limitación de acceso no encontrada' });
    }
    return res.status(200).json(limitacion);
  } catch (error) {
    return res.status(400).json({ mensaje: error.message });
  }
}

// PUT /api/limitaciones-acceso/:id
export async function putActualizarLimitacion(req, res) {
  try {
    const actualizada = await actualizarLimitacion(req.params.id, req.body);
    if (!actualizada) {
      return res.status(404).json({ mensaje: 'Limitación de acceso no encontrada' });
    }
    return res.status(200).json(actualizada);
  } catch (error) {
    return res.status(400).json({ mensaje: error.message });
  }
}

// DELETE /api/limitaciones-acceso/:id
export async function deleteLimitacion(req, res) {
  try {
    const eliminada = await eliminarLimitacion(req.params.id);
    if (!eliminada) {
      return res.status(404).json({ mensaje: 'Limitación de acceso no encontrada' });
    }
    return res.status(200).json({ mensaje: 'Limitación eliminada correctamente', eliminada });
  } catch (error) {
    return res.status(400).json({ mensaje: error.message });
  }
}

// POST /api/limitaciones-acceso/verificar
export async function postVerificarAcceso(req, res) {
  try {
    const { clave, tipo, monto } = req.body;
    if (!clave) {
      return res.status(400).json({ mensaje: 'La clave es obligatoria' });
    }

    const resultado = await evaluarYRegistrarAcceso({ clave, tipo, monto });
    const statusCode = resultado.permitido ? 200 : 429;
    return res.status(statusCode).json(resultado);
  } catch (error) {
    return res.status(500).json({ mensaje: error.message });
  }
}