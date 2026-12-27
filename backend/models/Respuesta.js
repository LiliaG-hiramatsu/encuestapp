import { model, Schema, Types } from 'mongoose';

let respuestaSchema = new Schema({
    encuesta: { type: Types.ObjectId, ref: 'encuestas', required: true, index: true },
    respuestas: [{
        _id: false,
        pregunta: { type: Types.ObjectId, required: true },
        respuesta: Schema.Types.Mixed // texto, o arreglo si es multiple
    }],
    fecha: { type: Date, default: Date.now }
})

export default model('respuestas', respuestaSchema);
