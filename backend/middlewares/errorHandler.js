// Express reconoce al manejador de errores por sus cuatro parametros
export default function (err, req, res, next) {
  if (err.name === 'CastError') {
    return res.status(404).json({ success: false, message: 'Encuesta no encontrada', response: null })
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Ya existe una cuenta con ese correo', response: null })
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ success: false, message: 'El pedido no es válido', response: null })
  }
  console.error(err)
  return res.status(500).json({ success: false, message: 'Ocurrió un error en el servidor', response: null })
}
