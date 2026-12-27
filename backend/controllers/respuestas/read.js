import Encuesta from "../../models/Encuesta.js";
import Respuesta from "../../models/Respuesta.js";

// resultados: solo para quien creo la encuesta
export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOne({ _id: req.params.id, creador: req.usuario.userId }).lean()
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Encuesta no encontrada", response: null })
        }
        let recibidas = await Respuesta.find({ encuesta: encuesta._id }).sort('-fecha').lean()
        let resultados = encuesta.preguntas.map(pregunta => {
            let valores = recibidas.flatMap(({ respuestas }) =>
                respuestas.find(item => item.pregunta.equals(pregunta._id))?.respuesta ?? [])
            return pregunta.tipo === 'texto'
                ? { ...pregunta, textos: valores }
                : {
                    ...pregunta,
                    conteo: pregunta.opciones.map(opcion => ({
                        opcion,
                        total: valores.filter(valor => valor === opcion).length
                    }))
                }
        })
        let { _id, titulo, descripcion, activa } = encuesta
        return res.status(200).json({
            success: true,
            message: "Resultados encontrados",
            response: { _id, titulo, descripcion, activa, total: recibidas.length, resultados }
        })
    } catch (error) {
        return next(error)
    }
}
