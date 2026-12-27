import Usuario from '../models/Usuario.js'

export default async (req, res, next) => {
    try {
        if (await Usuario.exists({ email: req.body.email })) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una cuenta con ese correo',
                response: null
            })
        }
        return next()
    } catch (error) {
        return next(error)
    }
}
