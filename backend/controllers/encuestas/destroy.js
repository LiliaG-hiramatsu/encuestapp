import Encuesta from "../../models/Encuesta.js";
import Respuesta from "../../models/Respuesta.js";

export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.findOneAndDelete({ _id: req.params.id, creador: req.usuario.userId })
        if (!encuesta) {
            return res.status(404).json({ success: false, message: "Encuesta no encontrada", response: null })
        }
        await Respuesta.deleteMany({ encuesta: encuesta._id })
        return res.status(200).json({ success: true, message: "Encuesta eliminada", response: encuesta._id })
    } catch (error) {
        return next(error)
    }
}
