import { hash } from 'bcrypt'

// guarda la contraseña cifrada, nunca el texto original
export default async (req, res, next) => {
    try {
        req.body.password = await hash(req.body.password, 10)
        return next()
    } catch (error) {
        return next(error)
    }
}
