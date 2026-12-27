import { Router } from 'express'
import create from '../controllers/encuestas/create.js'
import read from '../controllers/encuestas/read.js'
import update from '../controllers/encuestas/update.js'
import edit from '../controllers/encuestas/edit.js'
import destroy from '../controllers/encuestas/destroy.js'
import resultados from '../controllers/respuestas/read.js'
import isValidToken from '../middlewares/isValidToken.js'
import validator from '../middlewares/validator.js'
import { encuestaSchema, estadoSchema } from '../schemas/encuesta.js'

let router = Router();

router.use(isValidToken) // todas requieren sesion
router.post('/', validator(encuestaSchema), create)
router.get('/', read)
router.get('/:id/resultados', resultados)
router.put('/:id', validator(encuestaSchema), edit)
router.patch('/:id', validator(estadoSchema), update)
router.delete('/:id', destroy)

export default router
