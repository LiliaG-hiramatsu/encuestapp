let messages = {
    'any.required': '{{#label}} es obligatorio',
    'string.empty': '{{#label}} no puede estar vacío',
    'string.min': '{{#label}} debe tener al menos {{#limit}} caracteres',
    'string.max': '{{#label}} puede tener hasta {{#limit}} caracteres',
    'string.email': '{{#label}} no es válido',
    'array.min': '{{#label}} debe tener al menos {{#limit}}',
    'array.max': '{{#label}} puede tener hasta {{#limit}}',
    'array.unique': 'Hay opciones repetidas'
}

export default (schema) => (req, res, next) => {
    let { error, value } = schema.validate(req.body, {
        abortEarly: false,
        messages,
        errors: { wrap: { label: false } }
    })
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details.map(detail => detail.message).join('. '),
            response: null
        })
    }
    req.body = value
    return next()
}
