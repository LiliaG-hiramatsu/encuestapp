import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api';
import Aviso from './Aviso';

const TIPOS = {
  texto: 'Respuesta escrita',
  opciones: 'Elegir una opción',
  multiple: 'Elegir varias opciones',
};

const VACIA = { titulo: '', descripcion: '', preguntas: [{ tipo: 'texto', texto: '', opciones: [] }] };

export default function FormularioEncuesta({ encabezado, inicial = VACIA, preguntasFijas = false, guardar }) {
  const navigate = useNavigate();
  const siguienteId = useRef(inicial.preguntas.length);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [descripcion, setDescripcion] = useState(inicial.descripcion);
  const [preguntas, setPreguntas] = useState(() => inicial.preguntas.map(({ tipo, texto, opciones }, id) => (
    { id, tipo, texto, opciones: opciones.length ? opciones : ['', ''] }
  )));
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (id, cambios) =>
    setPreguntas(preguntas.map((p) => (p.id === id ? { ...p, ...cambios } : p)));

  const agregar = () =>
    setPreguntas([...preguntas, { id: siguienteId.current++, tipo: 'texto', texto: '', opciones: ['', ''] }]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const { data } = await guardar({
        titulo,
        descripcion,
        preguntas: preguntas.map(({ tipo, texto, opciones }) => ({ tipo, texto, opciones: tipo === 'texto' ? [] : opciones })),
      });
      navigate(`/encuestas/${data.response._id}`);
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h1 className="text-3xl font-bold text-blue-900">{encabezado}</h1>
      <div className="tarjeta space-y-4">
        <label className="block">Título
          <input className="campo mt-1" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required />
        </label>
        <label className="block">Descripción (opcional)
          <textarea className="campo mt-1" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} />
        </label>
      </div>

      {preguntasFijas && (
        <p className="rounded bg-blue-100 p-3 text-blue-900">Esta encuesta ya tiene respuestas, por eso solo podés cambiar el título y la descripción.</p>
      )}

      {preguntas.map((p, i) => (
        <fieldset key={p.id} disabled={preguntasFijas} className="tarjeta space-y-4">
          <legend className="sr-only">Pregunta {i + 1}</legend>
          <label className="block">Pregunta {i + 1}
            <input className="campo mt-1" value={p.texto} onChange={(e) => cambiar(p.id, { texto: e.target.value })} maxLength={300} required />
          </label>
          <label className="block">Tipo de respuesta
            <select className="campo mt-1" value={p.tipo} onChange={(e) => cambiar(p.id, { tipo: e.target.value })}>
              {Object.entries(TIPOS).map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
            </select>
          </label>
          {p.tipo !== 'texto' && (
            <div className="space-y-2">
              {p.opciones.map((opcion, j) => (
                <div key={j} className="flex gap-2">
                  <input
                    className="campo"
                    aria-label={`Opción ${j + 1} de la pregunta ${i + 1}`}
                    placeholder={`Opción ${j + 1}`}
                    value={opcion}
                    onChange={(e) => cambiar(p.id, { opciones: p.opciones.map((o, k) => (k === j ? e.target.value : o)) })}
                    maxLength={150}
                    required
                  />
                  {!preguntasFijas && p.opciones.length > 2 && (
                    <button type="button" className="boton rojo" aria-label={`Quitar opción ${j + 1}`} onClick={() => cambiar(p.id, { opciones: p.opciones.filter((_, k) => k !== j) })}>Quitar</button>
                  )}
                </div>
              ))}
              {!preguntasFijas && p.opciones.length < 20 && (
                <button type="button" className="boton claro" onClick={() => cambiar(p.id, { opciones: [...p.opciones, ''] })}>Agregar opción</button>
              )}
            </div>
          )}
          {!preguntasFijas && preguntas.length > 1 && (
            <button type="button" className="boton rojo" onClick={() => setPreguntas(preguntas.filter(({ id }) => id !== p.id))}>Quitar pregunta</button>
          )}
        </fieldset>
      ))}

      <Aviso>{error}</Aviso>
      <div className="flex flex-wrap gap-3">
        {!preguntasFijas && preguntas.length < 30 && <button type="button" className="boton claro" onClick={agregar}>Agregar pregunta</button>}
        <button className="boton verde" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar encuesta'}</button>
      </div>
    </form>
  );
}
