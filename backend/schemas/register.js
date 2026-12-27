import joi from "joi";

let registerSchema = joi.object({
    nombre: joi.string().trim().min(2).max(40).required().label('El nombre'),
    apellido: joi.string().trim().min(2).max(40).required().label('El apellido'),
    email: joi.string().trim().lowercase().email({ tlds: false }).max(100).required().label('El correo'),
    password: joi.string().min(8).max(72, 'utf8').required().label('La contraseña') // 72 bytes: limite de bcrypt
})

export default registerSchema
