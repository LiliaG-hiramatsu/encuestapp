import { Router } from 'express'
import readPublic from '../controllers/encuestas/readPublic.js'
import create from '../controllers/respuestas/create.js'
import limitador from '../middlewares/limitador.js'
import validator from '../middlewares/validator.js'
import { respuestaSchema } from '../schemas/encuesta.js'

let router = Router();

// publicas: cualquiera con el enlace puede responder
router.get('/:id', readPublic)
router.post('/:id', limitador(100), validator(respuestaSchema), create)

export default router
