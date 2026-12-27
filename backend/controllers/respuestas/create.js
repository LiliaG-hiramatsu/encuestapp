import Encuesta from "../../models/Encuesta.js";
import Respuesta from "../../models/Respuesta.js";

function esValida({ tipo, opciones }, respuesta) {
    if (tipo === 'texto') return typeof respuesta === 'string' && respuesta !== ''
    if (tipo === 'opciones') return opciones.includes(respuesta)
    return Array.isArray(respuesta) && respuesta.length > 0
        && new Set(respuesta).size === respuesta.length
        && respuesta.every(opcion => opciones.includes(opcion))
}

export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOne({ _id: req.params.id, activa: true })
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Esta encuesta no existe o está cerrada", response: null })
        }
        let recibidas = new Map(req.body.respuestas.map(({ pregunta, respuesta }) => [pregunta, respuesta]))
        let completas = encuesta.preguntas.every(pregunta => esValida(pregunta, recibidas.get(pregunta.id)))
        if (!completas) {
            return res.status(400).json({ success: false, message: "Respondé todas las preguntas", response: null })
        }
        await Respuesta.create({
            encuesta: encuesta._id,
            respuestas: encuesta.preguntas.map(({ id }) => ({ pregunta: id, respuesta: recibidas.get(id) }))
        })
        return res.status(201).json({ success: true, message: "Respuesta enviada", response: null })
    } catch (error) {
        return next(error)
    }
}
