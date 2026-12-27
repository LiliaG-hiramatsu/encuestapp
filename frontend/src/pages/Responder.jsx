import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

export default function Responder() {
  const { id } = useParams();
  const [encuesta, setEncuesta] = useState(null);
  const [error, setError] = useState('');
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
        respuestas: encuesta.preguntas.map(({ _id, tipo }) => ({
          pregunta: _id,
          respuesta: tipo === 'multiple' ? form.getAll(_id) : form.get(_id) ?? '',
        })),
      });
      setEnviada(true);
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  if (enviada) return <p role="status" className="tarjeta text-xl font-semibold">¡Gracias! Tu respuesta ya se envió.</p>;
  if (!encuesta) return error ? <Aviso>{error}</Aviso> : <p>Cargando la encuesta…</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-blue-900 wrap-anywhere">{encuesta.titulo}</h1>
        {encuesta.descripcion && <p className="mt-2 wrap-anywhere">{encuesta.descripcion}</p>}
      </div>
      {encuesta.preguntas.map((p) => (
        <fieldset key={p._id} className="tarjeta">
          <legend className="float-left mb-3 w-full text-lg font-semibold wrap-anywhere">{p.texto}</legend>
          <div className="clear-both">
            {p.tipo === 'texto' && <textarea className="campo" name={p._id} aria-label={p.texto} maxLength={2000} rows={3} required />}
            {p.tipo === 'multiple' && <p className="mb-2">Podés elegir más de una.</p>}
            {p.tipo !== 'texto' && p.opciones.map((opcion) => (
              <label key={opcion} className="flex items-center gap-3 py-2 wrap-anywhere">
                <input
                  className="size-5 shrink-0"
                  type={p.tipo === 'multiple' ? 'checkbox' : 'radio'}
                  name={p._id}
                  value={opcion}
                  required={p.tipo === 'opciones'}
                />
                {opcion}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Aviso>{error}</Aviso>
      <button className="boton verde" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar respuestas'}</button>
    </form>
  );
}
