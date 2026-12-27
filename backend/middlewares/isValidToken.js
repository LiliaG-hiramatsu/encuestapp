import jwt from 'jsonwebtoken'

export default (req, res, next) => {
    try {
        let token = (req.headers.authorization || '').replace(/^Bearer /, '')
        req.usuario = jwt.verify(token, process.env.SECRET_KEY, { algorithms: ['HS256'] })
        return next()
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Iniciá sesión para continuar',
            response: null
        })
    }
}
