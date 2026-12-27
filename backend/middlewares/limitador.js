import rateLimit from 'express-rate-limit'

// maximo de pedidos por IP cada 15 minutos
export default (limit) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiados intentos. Probá de nuevo en unos minutos', response: null }
})
