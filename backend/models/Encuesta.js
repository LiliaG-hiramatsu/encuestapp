import { model, Schema, Types } from 'mongoose'

let encuestaSchema = new Schema({
  titulo: { type: String, required: true },
  descripcion: { type: String, default: '' },
  preguntas: [{
    tipo: { type: String, enum: ['texto', 'opciones', 'multiple'], required: true },
    texto: { type: String, required: true },
    opciones: [String]
  }],
  creador: { type: Types.ObjectId, ref: 'usuarios', required: true, index: true },
  activa: { type: Boolean, default: true },
  fechaCreacion: { type: Date, default: Date.now }
});

export default model('encuestas', encuestaSchema);
