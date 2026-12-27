import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

process.env.NODE_ENV = 'test'
process.env.SECRET_KEY = 'clave-de-prueba'
let { default: app } = await import('../app.js')

let mongo, server, base, ana, beto, encuesta

async function pedir(metodo, ruta, { token, body } = {}) {
    let res = await fetch(base + ruta, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
        body: body && JSON.stringify(body)
    })
    return { status: res.status, ...(await res.json()) }
}

async function crearCuenta(nombre) {
    let datos = { email: nombre + '@example.com', password: 'contraseña-' + nombre }
    let alta = await pedir('POST', '/auth/registro', { body: { nombre, apellido: 'Prueba', ...datos } })
    assert.equal(alta.status, 201)
    return (await pedir('POST', '/auth/login', { body: datos })).response.token
}

before(async () => {
    server = app.listen(0)
    base = `http://localhost:${server.address().port}/api`
})
after(async () => {
    server.close()
    await mongoose.disconnect()
    await mongo?.stop()
})

test('sin base de datos responde 503 en lugar de quedarse esperando', async () => {
    assert.equal((await pedir('GET', '/salud')).status, 200)
    assert.equal((await pedir('GET', '/responder/' + new mongoose.Types.ObjectId())).status, 503)
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
    await mongoose.model('usuarios').init()
})

test('registro y login', async () => {
    ana = await crearCuenta('ana')
    beto = await crearCuenta('beto')
    let guardado = await mongoose.model('usuarios').findOne({ email: 'ana@example.com' }).select('+password')
    assert.match(guardado.password, /^\$2b\$/)

    let login = (email, password) => pedir('POST', '/auth/login', { body: { email, password } })
    assert.equal((await login('ANA@example.com', 'contraseña-ana')).status, 200)
    let mal = await login('ana@example.com', 'otra')
    let inexistente = await login('nadie@example.com', 'otra')
    assert.equal(mal.status, 401)
    assert.deepEqual(mal, inexistente)
    assert.equal((await login({ $ne: null }, { $ne: null })).status, 400)

    let repetida = await pedir('POST', '/auth/registro', { body: { nombre: 'Ana', apellido: 'Prueba', email: 'Ana@example.com', password: 'contraseña' } })
    assert.equal(repetida.status, 409)
    let corta = await pedir('POST', '/auth/registro', { body: { nombre: 'Ana', apellido: 'Prueba', email: 'c@example.com', password: '123' } })
    assert.equal(corta.message, 'La contraseña debe tener al menos 8 caracteres')
})

test('la lista de usuarios ya no es publica', async () => {
    assert.equal((await pedir('GET', '/usuarios')).status, 404)
})

test('crear encuestas requiere sesion y datos validos', async () => {
    let body = {
        titulo: 'Almuerzo',
        preguntas: [
            { tipo: 'texto', texto: '¿Qué mejorarías?' },
            { tipo: 'opciones', texto: '¿Venís?', opciones: ['Sí', 'No'] },
            { tipo: 'multiple', texto: '¿Qué días?', opciones: ['Lunes', 'Martes', 'Jueves'] }
        ]
    }
    assert.equal((await pedir('POST', '/encuestas', { body })).status, 401)
    assert.equal((await pedir('POST', '/encuestas', { token: ana + 'x', body })).status, 401)
    assert.equal((await pedir('POST', '/encuestas', { token: ana, body: { titulo: 'x', preguntas: [] } })).status, 400)
    assert.equal((await pedir('POST', '/encuestas', { token: ana, body: { titulo: 'x', preguntas: [{ tipo: 'opciones', texto: 'y', opciones: ['a'] }] } })).status, 400)
    let creada = await pedir('POST', '/encuestas', { token: ana, body })
    assert.equal(creada.status, 201)
    encuesta = creada.response
})

test('editar sin respuestas permite cambiar las preguntas', async () => {
    let ruta = '/encuestas/' + encuesta._id
    let { titulo, preguntas } = encuesta
    let limpias = preguntas.map(({ tipo, texto, opciones }) => ({ tipo, texto, opciones }))
    let soloTitulo = await pedir('PUT', ruta, { token: ana, body: { titulo: 'Cena', descripcion: 'Viernes', preguntas: limpias } })
    assert.equal(soloTitulo.status, 200)
    assert.equal(soloTitulo.response.titulo, 'Cena')
    assert.deepEqual(soloTitulo.response.preguntas, preguntas)

    let menos = await pedir('PUT', ruta, { token: ana, body: { titulo, preguntas: limpias.slice(0, 1) } })
    assert.equal(menos.response.preguntas.length, 1)
    assert.equal((await pedir('PUT', ruta, { token: ana, body: { titulo, preguntas: [] } })).status, 400)
    encuesta = (await pedir('PUT', ruta, { token: ana, body: { titulo, preguntas: limpias } })).response
    assert.equal(encuesta.preguntas.length, 3)
})

let responder = (valores) => pedir('POST', '/responder/' + encuesta._id, {
    body: { respuestas: valores.map((respuesta, i) => ({ pregunta: encuesta.preguntas[i]._id, respuesta })) }
})

test('responder sin cuenta y ver resultados', async () => {
    let publica = await pedir('GET', '/responder/' + encuesta._id)
    assert.equal(publica.response.preguntas.length, 3)
    assert.equal(publica.response.creador, undefined)

    assert.equal((await responder(['Nada', 'Sí', ['Lunes', 'Jueves']])).status, 201)
    assert.equal((await responder(['Precio', 'Sí', ['Lunes']])).status, 201)
    assert.equal((await responder(['Nada', 'Sí'])).status, 400)
    assert.equal((await responder(['Nada', 'Quizás', ['Lunes']])).status, 400)
    assert.equal((await responder(['Nada', 'Sí', ['Lunes', 'Lunes']])).status, 400)
    assert.equal((await responder(['  ', 'Sí', ['Lunes']])).status, 400)

    let { response } = await pedir('GET', `/encuestas/${encuesta._id}/resultados`, { token: ana })
    assert.equal(response.total, 2)
    assert.deepEqual(response.resultados[0].textos.sort(), ['Nada', 'Precio'])
    assert.deepEqual(response.resultados[1].conteo.map(c => c.total), [2, 0])
    assert.deepEqual(response.resultados[2].conteo.map(c => c.total), [2, 0, 1])
    assert.equal((await pedir('GET', '/encuestas', { token: ana })).response[0].total, 2)
})

test('editar con respuestas solo permite cambiar titulo y descripcion', async () => {
    let ruta = '/encuestas/' + encuesta._id
    let preguntas = encuesta.preguntas.map(({ tipo, texto, opciones }) => ({ tipo, texto, opciones }))
    assert.equal((await pedir('PUT', ruta, { token: ana, body: { titulo: 'x', preguntas: preguntas.slice(1) } })).status, 409)
    assert.equal((await pedir('PUT', ruta, { token: ana, body: { titulo: 'Merienda', preguntas } })).status, 200)
    let { response } = await pedir('GET', ruta + '/resultados', { token: ana })
    assert.equal(response.titulo, 'Merienda')
    assert.deepEqual(response.resultados[1].conteo.map(c => c.total), [2, 0])
})

test('preguntas opcionales y caminos segun la respuesta', async () => {
    let preguntas = [
        { tipo: 'opciones', texto: '¿Venís?', opciones: ['Sí', 'No'] },
        { tipo: 'opciones', texto: '¿Cómo?', opciones: ['Auto', 'Tren'], condicion: { pregunta: 0, opcion: 'Sí' } },
        { tipo: 'texto', texto: '¿Patente?', condicion: { pregunta: 1, opcion: 'Auto' } },
        { tipo: 'texto', texto: '¿Por qué no?', condicion: { pregunta: 0, opcion: 'No' } },
        { tipo: 'multiple', texto: '¿Días?', opciones: ['Lunes', 'Martes'], opcional: true }
    ]
    let crear = (preguntas) => pedir('POST', '/encuestas', { token: ana, body: { titulo: 'Caminos', preguntas } })
    let conCondicion = (condicion) => crear([preguntas[0], { ...preguntas[1], condicion }, preguntas[4]])
    assert.equal((await conCondicion({ pregunta: 0, opcion: 'Quizás' })).message, 'Revisá cuándo se muestra la pregunta 2')
    assert.equal((await conCondicion({ pregunta: 1, opcion: 'Auto' })).status, 400)
    assert.equal((await conCondicion({ pregunta: 9, opcion: 'Sí' })).status, 400)
    assert.equal((await crear([preguntas[4], { ...preguntas[1], condicion: { pregunta: 0, opcion: 'Lunes' } }])).status, 400)

    let { status, response: creada } = await crear(preguntas)
    assert.equal(status, 201)
    let enviar = async (valores) => (await pedir('POST', '/responder/' + creada._id, {
        body: { respuestas: Object.entries(valores).map(([i, respuesta]) => ({ pregunta: creada.preguntas[i]._id, respuesta })) }
    })).status
    assert.equal(await enviar({ 0: 'Sí' }), 400)
    assert.equal(await enviar({ 0: 'Sí', 1: 'Auto' }), 400)
    assert.equal(await enviar({ 0: 'No', 3: '' }), 400)
    assert.equal(await enviar({ 0: 'No', 3: 'Viajo', 4: ['Domingo'] }), 400)
    assert.equal(await enviar({ 0: 'Sí', 1: 'Auto', 2: 'AB123CD', 4: ['Lunes'] }), 201)
    assert.equal(await enviar({ 0: 'Sí', 1: 'Tren', 4: [] }), 201)
    // lo que llega de un camino que no corresponde se descarta, tambien si depende de otra pregunta oculta
    assert.equal(await enviar({ 0: 'No', 1: 'Auto', 2: 'colada', 3: 'Viajo' }), 201)

    let { resultados } = (await pedir('GET', `/encuestas/${creada._id}/resultados`, { token: ana })).response
    assert.deepEqual(resultados.map(r => r.respondieron), [3, 2, 1, 1, 1])
    assert.deepEqual(resultados[2].textos, ['AB123CD'])

    let editar = (preguntas) => pedir('PUT', '/encuestas/' + creada._id, { token: ana, body: { titulo: 'Caminos 2', preguntas } })
    assert.equal((await editar(preguntas)).status, 200)
    assert.equal((await editar(preguntas.map(p => ({ ...p, opcional: true })))).status, 409)
    assert.equal((await pedir('DELETE', '/encuestas/' + creada._id, { token: ana })).status, 200)
})

test('nadie accede a encuestas ajenas', async () => {
    let ruta = '/encuestas/' + encuesta._id
    assert.deepEqual((await pedir('GET', '/encuestas', { token: beto })).response, [])
    assert.equal((await pedir('GET', ruta + '/resultados', { token: beto })).status, 404)
    assert.equal((await pedir('PATCH', ruta, { token: beto, body: { activa: false } })).status, 404)
    assert.equal((await pedir('PUT', ruta, { token: beto, body: { titulo: 'x', preguntas: [{ tipo: 'texto', texto: 'y' }] } })).status, 404)
    assert.equal((await pedir('DELETE', ruta, { token: beto })).status, 404)
})

test('cerrar y eliminar', async () => {
    let ruta = '/encuestas/' + encuesta._id
    assert.equal((await pedir('PATCH', ruta, { token: ana, body: { activa: false } })).status, 200)
    assert.equal((await pedir('GET', '/responder/' + encuesta._id)).status, 404)
    assert.equal((await responder(['Nada', 'Sí', ['Lunes']])).status, 404)
    assert.equal((await pedir('DELETE', ruta, { token: ana })).status, 200)
    assert.equal(await mongoose.model('respuestas').countDocuments(), 0)
    assert.equal((await pedir('GET', '/responder/no-es-un-id')).status, 404)
})

test('limita los intentos de login', async () => {
    let estados = []
    for (let i = 0; i < 31; i++) estados.push((await pedir('POST', '/auth/login', { body: { email: 'x@x.com', password: 'x' } })).status)
    assert.equal(estados.at(-1), 429)
})
