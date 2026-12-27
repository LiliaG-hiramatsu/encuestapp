import mongoose from 'mongoose'

export default (req, res, next) => {
    if (mongoose.connection.readyState === 1) return next()
    return res.status(503).json({
        success: false,
        message: 'La base de datos no está disponible. Probá de nuevo en unos segundos',
        response: null
    })
}
