import Encuesta from "../../models/Encuesta.js";
import Respuesta from "../../models/Respuesta.js";

let contenido = (preguntas) => JSON.stringify(preguntas.map(({ tipo, texto, opciones, opcional, condicion }) =>
    [tipo, texto, opciones, Boolean(opcional), condicion?.pregunta, condicion?.opcion]))

// edita el contenido. Con respuestas recibidas, las preguntas ya no pueden cambiar para no invalidarlas
export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOne({ _id: req.params.id, creador: req.usuario.userId })
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Encuesta no encontrada", response: null })
        }
        let { titulo, descripcion, preguntas } = req.body
        // si no cambiaron se conservan sus ids, asi los formularios ya abiertos siguen sirviendo
        if (contenido(preguntas) !== contenido(encuesta.preguntas)) {
            if (await Respuesta.exists({ encuesta: encuesta._id })) {
                return res.status(409).json({
                    success: false,
                    message: "La encuesta ya tiene respuestas: solo podés cambiar el título y la descripción",
                    response: null
                })
            }
            encuesta.preguntas = preguntas
        }
        encuesta.set({ titulo, descripcion })
        await encuesta.save()
        return res.status(200).json({ success: true, message: "Encuesta actualizada", response: encuesta })
    } catch (error) {
        return next(error)
    }
}
