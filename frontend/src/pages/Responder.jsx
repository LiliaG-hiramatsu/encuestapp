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

  if (enviada) return <p role="status" className="tarjeta pagina py-14 text-center text-2xl font-bold text-balance">¡Gracias! Tu respuesta ya se envió.</p>;
  if (!encuesta) return error ? <div className="pagina"><Aviso>{error}</Aviso></div> : <p className="pagina text-gris">Cargando la encuesta…</p>;

  return (
    <form onSubmit={handleSubmit} className="pagina space-y-5">
      <div className="mb-8">
        <h1 className="titulo">{encuesta.titulo}</h1>
        {encuesta.descripcion && <p className="mt-3 text-lg text-gris wrap-anywhere">{encuesta.descripcion}</p>}
      </div>
      {encuesta.preguntas.map((p) => (
        <fieldset key={p._id} className="tarjeta">
          <legend className="float-left mb-4 w-full text-xl font-bold wrap-anywhere">{p.texto}</legend>
          <div className="clear-both space-y-2">
            {p.tipo === 'texto' && <textarea className="campo" name={p._id} aria-label={p.texto} maxLength={2000} rows={3} required />}
            {p.tipo === 'multiple' && <p className="mb-3 text-gris">Podés elegir más de una.</p>}
            {p.tipo !== 'texto' && p.opciones.map((opcion) => (
              <label key={opcion} className="flex cursor-pointer items-center gap-3 rounded-lg border border-borde px-4 py-3 transition-colors wrap-anywhere hover:border-verde has-checked:border-verde has-checked:bg-verde-claro">
                <input
                  className="size-5 shrink-0 accent-verde"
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
      <button className="boton principal w-full px-6 py-3 text-lg sm:w-auto" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar respuestas'}</button>
    </form>
  );
}
