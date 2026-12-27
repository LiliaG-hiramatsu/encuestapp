import Encuesta from "../../models/Encuesta.js";
import Respuesta from "../../models/Respuesta.js";

function esValida({ tipo, opciones }, respuesta) {
    if (tipo === 'texto') return typeof respuesta === 'string' && respuesta !== ''
    if (tipo === 'opciones') return opciones.includes(respuesta)
    return Array.isArray(respuesta) && respuesta.length > 0
        && new Set(respuesta).size === respuesta.length
        && respuesta.every(opcion => opciones.includes(opcion))
}

let vacia = (respuesta) => respuesta === undefined || respuesta.length === 0

// recorre en orden: una pregunta cuya condicion no se cumple no se muestra, y lo que llegue para ella se ignora
function revisar(preguntas, recibidas) {
    let aceptadas = []
    let elegidas = []
    for (let [i, pregunta] of preguntas.entries()) {
        let { condicion, opcional, id } = pregunta
        if (condicion && elegidas[condicion.pregunta] !== condicion.opcion) continue
        let respuesta = recibidas.get(id)
        if (opcional && vacia(respuesta)) continue
        if (!esValida(pregunta, respuesta)) return null
        elegidas[i] = respuesta
        aceptadas.push({ pregunta: id, respuesta })
    }
    return aceptadas
}

export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOne({ _id: req.params.id, activa: true })
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Esta encuesta no existe o está cerrada", response: null })
        }
        let recibidas = new Map(req.body.respuestas.map(({ pregunta, respuesta }) => [pregunta, respuesta]))
        let respuestas = revisar(encuesta.preguntas, recibidas)
        if (!respuestas) {
            return res.status(400).json({ success: false, message: "Respondé todas las preguntas obligatorias", response: null })
        }
        await Respuesta.create({ encuesta: encuesta._id, respuestas })
        return res.status(201).json({ success: true, message: "Respuesta enviada", response: null })
    } catch (error) {
        return next(error)
    }
}
