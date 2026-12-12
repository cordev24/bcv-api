const tasasEnMemoria = new Map();

function validarFecha(fecha) {
  if (!fecha) return false;
  const parsed = new Date(fecha);
  return !Number.isNaN(parsed.getTime());
}

export async function obtenerTasaActual(req, res, next) {
  try {
    const { moneda = 'USD' } = req.query;
    const codigoMoneda = String(moneda).toUpperCase();

    const tasa = tasasEnMemoria.get(codigoMoneda);
    if (!tasa) {
      return res.status(404).json({
        ok: false,
        message: 'No hay tasa registrada para la moneda ' + codigoMoneda,
      });
    }

    return res.status(200).json({
      ok: true,
      moneda: codigoMoneda,
      data: tasa,
    });
  } catch (error) {
    return next(error);
  }
}

export async function obtenerTasaPorFecha(req, res, next) {
  try {
    const { fecha } = req.params;
    const { moneda = 'USD' } = req.query;

    if (!validarFecha(fecha)) {
      return res.status(400).json({
        ok: false,
        message: 'La fecha proporcionada no es válida',
      });
    }

    const clave = String(moneda).toUpperCase() + '_' + fecha;
    const registro = tasasEnMemoria.get(clave);

    if (!registro) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontró una tasa para esa fecha',
      });
    }

    return res.status(200).json({
      ok: true,
      data: registro,
    });
  } catch (error) {
    return next(error);
  }
}

export async function registrarTasa(req, res, next) {
  try {
    const { fecha, valor, moneda = 'USD' } = req.body;
    const valorNumerico = Number(valor);
    const codigoMoneda = String(moneda).toUpperCase();

    if (!validarFecha(fecha) || !Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'Debes enviar una fecha válida y un valor numérico mayor que cero',
      });
    }

    const registro = {
      moneda: codigoMoneda,
      fecha: fecha,
      valor: valorNumerico,
      actualizadoEn: new Date().toISOString(),
    };
    tasasEnMemoria.set(codigoMoneda, registro);
    tasasEnMemoria.set(codigoMoneda + '_' + fecha, registro);

    return res.status(201).json({
      ok: true,
      data: registro,
    });
  } catch (error) {
    return next(error);
  }