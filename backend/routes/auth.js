import { Router } from 'express';
import register from '../controllers/auth/register.js';
import signin from '../controllers/auth/signin.js';
import validator from '../middlewares/validator.js';
import existsUser from '../middlewares/existsUser.js';
import isValidPassword from '../middlewares/isValidPassword.js';
import limitador from '../middlewares/limitador.js';
import registerSchema from '../schemas/register.js';
import signinSchema from '../schemas/signin.js';

let authRouter = Router()

authRouter.use(limitador(30))
authRouter.post('/registro', validator(registerSchema), existsUser, isValidPassword, register)
authRouter.post('/login', validator(signinSchema), signin)

export default authRouter
