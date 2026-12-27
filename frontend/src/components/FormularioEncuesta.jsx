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
    <form onSubmit={handleSubmit} className="pagina space-y-5">
      <h1 className="titulo mb-6">{encabezado}</h1>
      <div className="tarjeta space-y-4">
        <label className="etiqueta">Título
          <input className="campo mt-1.5" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required />
        </label>
        <label className="etiqueta">Descripción (opcional)
          <textarea className="campo mt-1.5" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} />
        </label>
      </div>

      {preguntasFijas && (
        <p className="rounded-lg bg-verde-claro px-4 py-3 text-verde-oscuro">Esta encuesta ya tiene respuestas, por eso solo podés cambiar el título y la descripción.</p>
      )}

      {preguntas.map((p, i) => (
        <fieldset key={p.id} disabled={preguntasFijas} className="tarjeta space-y-4">
          <legend className="sr-only">Pregunta {i + 1}</legend>
          <div>
            <div className="mb-1.5 flex min-h-8 items-center justify-between gap-3">
              <label htmlFor={`pregunta-${p.id}`} className="text-lg font-bold">Pregunta {i + 1}</label>
              {!preguntasFijas && preguntas.length > 1 && (
                <button type="button" className="boton rojo -mr-3 px-3 py-1 text-sm" aria-label={`Quitar pregunta ${i + 1}`} onClick={() => setPreguntas(preguntas.filter(({ id }) => id !== p.id))}>Quitar</button>
              )}
            </div>
            <input id={`pregunta-${p.id}`} className="campo" value={p.texto} onChange={(e) => cambiar(p.id, { texto: e.target.value })} maxLength={300} required />
          </div>
          <label className="etiqueta">Tipo de respuesta
            <select className="campo mt-1.5" value={p.tipo} onChange={(e) => cambiar(p.id, { tipo: e.target.value })}>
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
                <button type="button" className="boton secundario" onClick={() => cambiar(p.id, { opciones: [...p.opciones, ''] })}>Agregar opción</button>
              )}
            </div>
          )}
        </fieldset>
      ))}

      {!preguntasFijas && preguntas.length < 30 && (
        <button type="button" className="w-full cursor-pointer rounded-2xl border-2 border-dashed border-[#a9bcc8] px-4 py-5 font-semibold text-verde transition-colors hover:border-verde hover:bg-verde-claro" onClick={agregar}>Agregar pregunta</button>
      )}

      <Aviso>{error}</Aviso>
      <div className="flex justify-end">
        <button className="boton principal w-full px-6 py-3 text-lg sm:w-auto" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar encuesta'}</button>
      </div>
    </form>
  );
}
