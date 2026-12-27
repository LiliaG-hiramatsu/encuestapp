import Encuesta from "../../models/Encuesta.js";

// abre o cierra una encuesta. Las preguntas no se editan para no invalidar respuestas ya recibidas
export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOneAndUpdate(
            { _id: req.params.id, creador: req.usuario.userId },
            { activa: req.body.activa },
            { new: true }
        )
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Encuesta no encontrada", response: null })
        }
        return res.status(200).json({ success: true, message: "Encuesta actualizada", response: encuesta })
    } catch (error) {
        return next(error)
    }
}
