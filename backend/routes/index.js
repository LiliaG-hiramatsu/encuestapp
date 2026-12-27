import { Router } from 'express';
import authRouter from './auth.js'
import encuestaRouter from './encuestas.js'
import respuestaRouter from './respuestas.js'
import baseConectada from '../middlewares/baseConectada.js'

let router = Router();

router.get('/salud', (req, res) => res.json({ success: true, message: 'ok', response: null }))

router.use(baseConectada)
router.use('/auth', authRouter)
router.use('/encuestas', encuestaRouter)
router.use('/responder', respuestaRouter)

export default router
