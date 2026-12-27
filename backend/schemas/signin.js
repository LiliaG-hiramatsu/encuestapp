import joi from "joi";

let signinSchema = joi.object({
    email: joi.string().trim().lowercase().max(100).required().label('El correo'),
    password: joi.string().max(200).required().label('La contraseña')
})

export default signinSchema
