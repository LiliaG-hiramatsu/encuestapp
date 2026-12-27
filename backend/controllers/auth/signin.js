import { compare } from 'bcrypt'
import jwt from 'jsonwebtoken'
import Usuario from '../../models/Usuario.js'

// el mismo mensaje en ambos casos, para no revelar que correos estan registrados
export default async (req, res, next) => {
    try {
        let { email, password } = req.body
        let usuario = await Usuario.findOne({ email }).select('+password')
        if (!usuario || !(await compare(password, usuario.password))) {
            return res.status(401).json({
                success: false,
                message: 'El correo o la contraseña no son correctos',
                response: null
            })
        }
        let token = jwt.sign({ userId: usuario._id }, process.env.SECRET_KEY, { expiresIn: '7d' })
        return res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            response: { token, nombre: usuario.nombre }
        })
    } catch (error) {
        return next(error)
    }
}
