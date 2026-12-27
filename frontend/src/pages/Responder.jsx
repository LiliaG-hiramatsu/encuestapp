import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

// recorre en orden: si una pregunta queda oculta, tambien las que dependen de ella
function preguntasVisibles(preguntas, elegidas) {
  const visibles = [];
  preguntas.forEach(({ condicion }, i) => {
    visibles[i] = !condicion
      || (visibles[condicion.pregunta] && elegidas[preguntas[condicion.pregunta]._id] === condicion.opcion);
  });
  return visibles;
}

export default function Responder() {
  const { id } = useParams();
  const [encuesta, setEncuesta] = useState(null);
  const [error, setError] = useState('');
  const [elegidas, setElegidas] = useState({}); // opcion marcada en cada pregunta de opcion unica
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);

  useEffect(() => {
    api.get(`/responder/${id}`)
      .then(({ data }) => setEncuesta(data.response))
      .catch((err) => setError(mensajeDeError(err)));
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError('');
    setEnviando(true);
    try {
      await api.post(`/responder/${id}`, {
        respuestas: encuesta.preguntas
          // las ocultas estan deshabilitadas, asi que no llegan al formulario
          .map(({ _id, tipo }) => ({ pregunta: _id, respuesta: tipo === 'multiple' ? form.getAll(_id) : form.get(_id) ?? '' }))
          .filter(({ respuesta }) => respuesta.length > 0),
      });
      setEnviada(true);
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  if (enviada) return <p role="status" className="tarjeta pagina py-14 text-center text-2xl font-bold text-balance">¡Gracias! Tu respuesta ya se envió.</p>;
  if (!encuesta) return error ? <div className="pagina"><Aviso>{error}</Aviso></div> : <p className="pagina text-gris">Cargando la encuesta…</p>;

  const visibles = preguntasVisibles(encuesta.preguntas, elegidas);

  return (
    <form onSubmit={handleSubmit} className="pagina space-y-5">
      <div className="mb-8">
        <h1 className="titulo">{encuesta.titulo}</h1>
        {encuesta.descripcion && <p className="mt-3 text-lg text-gris wrap-anywhere">{encuesta.descripcion}</p>}
      </div>
      {encuesta.preguntas.map((p, i) => (
        <fieldset key={p._id} hidden={!visibles[i]} disabled={!visibles[i]} className="tarjeta">
          <legend className="float-left mb-4 w-full text-xl font-bold wrap-anywhere">{p.texto}{p.opcional && <span className="text-base font-normal text-gris"> (opcional)</span>}</legend>
          <div className="clear-both space-y-2">
            {p.tipo === 'texto' && <textarea className="campo" name={p._id} aria-label={p.texto} maxLength={2000} rows={3} required={!p.opcional} />}
            {p.tipo === 'multiple' && <p className="mb-3 text-gris">Podés elegir más de una.</p>}
            {p.tipo !== 'texto' && p.opciones.map((opcion) => (
              <label key={opcion} className="flex cursor-pointer items-center gap-3 rounded-lg border border-borde px-4 py-3 transition-colors wrap-anywhere hover:border-verde has-checked:border-verde has-checked:bg-verde-claro">
                <input
                  className="size-5 shrink-0 accent-verde"
                  type={p.tipo === 'multiple' ? 'checkbox' : 'radio'}
                  name={p._id}
                  value={opcion}
                  required={p.tipo === 'opciones' && !p.opcional}
                  {...(p.tipo === 'opciones' && {
                    checked: elegidas[p._id] === opcion,
                    onChange: () => setElegidas({ ...elegidas, [p._id]: opcion }),
                  })}
                />
                {opcion}
              </label>
            ))}
            {p.opcional && elegidas[p._id] && (
              <button type="button" className="enlace cursor-pointer py-1" onClick={() => setElegidas({ ...elegidas, [p._id]: undefined })}>Borrar respuesta</button>
            )}
          </div>
        </fieldset>
      ))}
      <Aviso>{error}</Aviso>
      <button className="boton principal w-full px-6 py-3 text-lg sm:w-auto" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar respuestas'}</button>
    </form>
  );
}
