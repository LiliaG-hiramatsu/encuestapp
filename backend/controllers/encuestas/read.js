import Encuesta from '../../models/Encuesta.js'
import Respuesta from '../../models/Respuesta.js'

// encuestas del usuario logueado, con la cantidad de respuestas de cada una
export default async (req, res, next) => {
    try {
        let encuestas = await Encuesta.find({ creador: req.usuario.userId }).sort('-fechaCreacion').lean()
        let totales = await Respuesta.aggregate([
            { $match: { encuesta: { $in: encuestas.map(encuesta => encuesta._id) } } },
            { $group: { _id: '$encuesta', total: { $sum: 1 } } }
        ])
        let porEncuesta = Object.fromEntries(totales.map(({ _id, total }) => [_id, total]))
        return res.status(200).json({
            success: true,
            message: 'Encuestas encontradas',
            response: encuestas.map(encuesta => ({ ...encuesta, total: porEncuesta[encuesta._id] || 0 }))
        })
    } catch (error) {
        return next(error)
    }
}
