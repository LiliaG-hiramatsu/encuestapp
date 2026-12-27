import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api';
import Aviso from './Aviso';

const TIPOS = {
  texto: 'Respuesta escrita',
  opciones: 'Elegir una opción',
  multiple: 'Elegir varias opciones',
};

const NUEVA = { tipo: 'texto', texto: '', opciones: ['', ''], opcional: false, condicion: null };
// su pregunta u opcion de origen se quito: hay que volver a elegir antes de guardar
const ROTA = { id: null, opcion: null };

const VACIA = { titulo: '', descripcion: '', preguntas: [{ tipo: 'texto', texto: '', opciones: [] }] };

export default function FormularioEncuesta({ encabezado, inicial = VACIA, preguntasFijas = false, guardar }) {
  const navigate = useNavigate();
  const siguienteId = useRef(inicial.preguntas.length);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [descripcion, setDescripcion] = useState(inicial.descripcion);
  const [preguntas, setPreguntas] = useState(() => inicial.preguntas.map(({ tipo, texto, opciones, opcional = false, condicion }, id) => ({
    id,
    tipo,
    texto,
    opcional,
    opciones: opciones.length ? opciones : ['', ''],
    // mientras se edita, la condicion apunta a la posicion de la opcion para seguirla si cambia su texto
    condicion: condicion
      ? { id: condicion.pregunta, opcion: inicial.preguntas[condicion.pregunta].opciones.indexOf(condicion.opcion) }
      : null,
  })));
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (id, cambios) =>
    setPreguntas(preguntas.map((p) => (p.id === id ? { ...p, ...cambios } : p)));

  const agregar = () =>
    setPreguntas([...preguntas, { ...NUEVA, id: siguienteId.current++ }]);

  // actualiza las condiciones que dependen de una pregunta
  const ajustar = (lista, id, nueva) =>
    lista.map((p) => (p.condicion?.id === id ? { ...p, condicion: nueva(p.condicion) } : p));

  const quitar = (id) => setPreguntas(ajustar(preguntas.filter((p) => p.id !== id), id, () => ROTA));

  function cambiarTipo(id, tipo) {
    const lista = preguntas.map((p) => (p.id === id ? { ...p, tipo } : p));
    setPreguntas(tipo === 'opciones' ? lista : ajustar(lista, id, () => ROTA));
  }

  function quitarOpcion(id, j) {
    const lista = preguntas.map((p) => (p.id === id ? { ...p, opciones: p.opciones.filter((_, k) => k !== j) } : p));
    setPreguntas(ajustar(lista, id, (c) => {
      if (c.opcion === j) return ROTA;
      return c.opcion > j ? { ...c, opcion: c.opcion - 1 } : c;
    }));
  }

  function cambiarCondicion(id, valor) {
    const [origen, opcion] = valor.split(':').map(Number);
    cambiar(id, { condicion: valor === 'siempre' ? null : { id: origen, opcion } });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const { data } = await guardar({
        titulo,
        descripcion,
        preguntas: preguntas.map(({ tipo, texto, opciones, opcional, condicion }) => {
          const origen = condicion ? preguntas.findIndex(({ id }) => id === condicion.id) : -1;
          return {
            tipo,
            texto,
            opcional,
            opciones: tipo === 'texto' ? [] : opciones,
            ...(origen >= 0 && { condicion: { pregunta: origen, opcion: preguntas[origen].opciones[condicion.opcion] } }),
          };
        }),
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

      {preguntas.map((p, i) => {
        const origenes = preguntas.slice(0, i).map((o, n) => ({ ...o, numero: n + 1 })).filter((o) => o.tipo === 'opciones');
        return (
        <fieldset key={p.id} disabled={preguntasFijas} className={`tarjeta space-y-4 ${p.condicion ? 'border-l-4 border-l-naranja sm:ml-8' : ''}`}>
          <legend className="sr-only">Pregunta {i + 1}</legend>
          <div>
            <div className="mb-1.5 flex min-h-8 items-center justify-between gap-3">
              <label htmlFor={`pregunta-${p.id}`} className="text-lg font-bold">Pregunta {i + 1}</label>
              {!preguntasFijas && preguntas.length > 1 && (
                <button type="button" className="boton rojo -mr-3 px-3 py-1 text-sm" aria-label={`Quitar pregunta ${i + 1}`} onClick={() => quitar(p.id)}>Quitar</button>
              )}
            </div>
            <input id={`pregunta-${p.id}`} className="campo" value={p.texto} onChange={(e) => cambiar(p.id, { texto: e.target.value })} maxLength={300} required />
          </div>
          <label className="etiqueta">Tipo de respuesta
            <select className="campo mt-1.5" value={p.tipo} onChange={(e) => cambiarTipo(p.id, e.target.value)}>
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
                    <button type="button" className="boton rojo" aria-label={`Quitar opción ${j + 1}`} onClick={() => quitarOpcion(p.id, j)}>Quitar</button>
                  )}
                </div>
              ))}
              {!preguntasFijas && p.opciones.length < 20 && (
                <button type="button" className="boton secundario" onClick={() => cambiar(p.id, { opciones: [...p.opciones, ''] })}>Agregar opción</button>
              )}
            </div>
          )}
          {(p.condicion || origenes.length > 0) && (
            <label className="etiqueta">Cuándo se muestra
              <select
                className="campo mt-1.5"
                value={!p.condicion ? 'siempre' : p.condicion.id === null ? '' : `${p.condicion.id}:${p.condicion.opcion}`}
                onChange={(e) => cambiarCondicion(p.id, e.target.value)}
                required
              >
                <option value="" disabled hidden>Elegí de nuevo cuándo se muestra</option>
                <option value="siempre">Siempre</option>
                {origenes.map((o) => (
                  <optgroup key={o.id} label={`Si en la pregunta ${o.numero} responden`}>
                    {o.opciones.map((opcion, j) => (
                      <option key={j} value={`${o.id}:${j}`}>{`Pregunta ${o.numero}: ${opcion || `Opción ${j + 1}`}`}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          <label className="flex w-fit cursor-pointer items-center gap-2.5 font-medium">
            <input type="checkbox" className="size-5 accent-verde" checked={p.opcional} onChange={(e) => cambiar(p.id, { opcional: e.target.checked })} />
            Respuesta opcional
          </label>
        </fieldset>
        );
      })}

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
