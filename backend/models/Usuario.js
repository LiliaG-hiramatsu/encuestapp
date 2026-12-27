import { model, Schema } from 'mongoose';

let usuarioSchema = new Schema({
    nombre: { type: String, required: true },
    apellido: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false } // hash, nunca se devuelve
})

export default model('usuarios', usuarioSchema);
