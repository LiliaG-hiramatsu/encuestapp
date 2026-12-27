import joi from "joi";

let pregunta = joi.object({
    tipo: joi.string().valid('texto', 'opciones', 'multiple').required().label('El tipo de pregunta'),
    texto: joi.string().trim().max(300).required().label('El texto de la pregunta'),
    opciones: joi.when('tipo', {
        is: 'texto',
        then: joi.array().max(0).default([]),
        otherwise: joi.array().items(joi.string().trim().max(150).label('Cada opción')).min(2).max(20).unique().required()
    }).label('La lista de opciones')
})

export let encuestaSchema = joi.object({
    titulo: joi.string().trim().max(120).required().label('El título'),
    descripcion: joi.string().trim().allow('').max(500).default('').label('La descripción'),
    preguntas: joi.array().items(pregunta).min(1).max(30).required().label('La lista de preguntas')
})

export let estadoSchema = joi.object({
    activa: joi.boolean().required().label('El estado')
})

export let respuestaSchema = joi.object({
    respuestas: joi.array().max(30).items(joi.object({
        pregunta: joi.string().hex().length(24).required(),
        respuesta: joi.alternatives(
            joi.string().trim().max(2000),
            joi.array().items(joi.string().max(150)).max(20)
        ).required()
    })).required().label('La lista de respuestas')
})
