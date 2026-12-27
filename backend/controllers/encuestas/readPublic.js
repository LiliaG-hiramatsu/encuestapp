import Encuesta from "../../models/Encuesta.js";

// lo que ve quien responde: sin datos del creador
export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOne({ _id: req.params.id, activa: true }, 'titulo descripcion preguntas')
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Esta encuesta no existe o está cerrada", response: null })
        }
        return res.status(200).json({ success: true, message: "Encuesta encontrada", response: encuesta })
    } catch (error) {
        return next(error)
    }
}
