import Encuesta from "../../models/Encuesta.js";

export default async (req, res, next) => {
    try {
        let encuesta = await Encuesta.create({ ...req.body, creador: req.usuario.userId })
        return res.status(201).json({
            success: true,
            message: "Encuesta creada",
            response: encuesta
        })
    } catch (error) {
        return next(error)
    }
}
