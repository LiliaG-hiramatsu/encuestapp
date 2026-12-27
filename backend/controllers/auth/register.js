import Usuario from "../../models/Usuario.js";

export default async (req, res, next) => {
    try {
        await Usuario.create(req.body)
        return res.status(201).json({
            success: true,
            message: 'Usuario creado',
            response: null
        })
    } catch (error) {
        return next(error)
    }
}
