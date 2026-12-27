import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

export default function Resultados() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [encuesta, setEncuesta] = useState(null);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);
  const enlace = `${window.location.origin}/responder/${id}`;

  useEffect(() => {
    api.get(`/encuestas/${id}/resultados`)
      .then(({ data }) => setEncuesta(data.response))
      .catch((err) => setError(mensajeDeError(err)));
  }, [id]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
    } catch {
      setError('No se pudo copiar. Seleccioná el enlace y copialo a mano.');
    }
  }

  async function cambiarEstado() {
    setError('');
    try {
      const { data } = await api.patch(`/encuestas/${id}`, { activa: !encuesta.activa });
      setEncuesta({ ...encuesta, activa: data.response.activa });
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar esta encuesta y todas sus respuestas? No se puede deshacer.')) return;
    try {
      await api.delete(`/encuestas/${id}`);
      navigate('/encuestas');
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  if (!encuesta) return error ? <Aviso>{error}</Aviso> : <p>Cargando…</p>;

  return (
    <div className="space-y-5">
      <Link to="/encuestas" className="text-blue-700 underline">Volver a mis encuestas</Link>
      <h1 className="text-3xl font-bold text-blue-900 wrap-anywhere">{encuesta.titulo}</h1>
      <Aviso>{error}</Aviso>

      <section className="tarjeta space-y-4">
        {encuesta.activa ? (
          <div className="flex flex-wrap gap-2">
            <input className="campo min-w-0 flex-1 basis-60" readOnly value={enlace} aria-label="Enlace para responder" onFocus={(e) => e.target.select()} />
            <button type="button" className="boton azul" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar enlace'}</button>
          </div>
        ) : <p>La encuesta está cerrada y no recibe respuestas.</p>}
        <div className="flex flex-wrap gap-3">
          <Link to={`/encuestas/${id}/editar`} className="boton claro">Editar</Link>
          <button type="button" className="boton claro" onClick={cambiarEstado}>{encuesta.activa ? 'Cerrar encuesta' : 'Volver a abrir'}</button>
          <button type="button" className="boton rojo" onClick={eliminar}>Eliminar</button>
        </div>
      </section>

      <h2 className="text-2xl font-bold text-blue-900">{encuesta.total} {encuesta.total === 1 ? 'respuesta' : 'respuestas'}</h2>
      {encuesta.resultados.map((p) => (
        <section key={p._id} className="tarjeta">
          <h3 className="mb-4 text-lg font-semibold wrap-anywhere">{p.texto}</h3>
          {p.textos?.length === 0 && <p>Sin respuestas todavía.</p>}
          {p.textos?.length > 0 && (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {p.textos.map((texto, i) => <li key={i} className="rounded bg-blue-50 p-3 wrap-anywhere whitespace-pre-wrap">{texto}</li>)}
            </ul>
          )}
          {p.conteo?.map(({ opcion, total }) => {
            const porcentaje = encuesta.total ? Math.round((total / encuesta.total) * 100) : 0;
            return (
              <div key={opcion} className="mb-3">
                <div className="flex justify-between gap-4">
                  <span className="wrap-anywhere">{opcion}</span>
                  <span className="shrink-0">{total} ({porcentaje}%)</span>
                </div>
                <div className="mt-1 h-3 rounded bg-blue-100"><div className="h-3 rounded bg-blue-700" style={{ width: `${porcentaje}%` }} /></div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
