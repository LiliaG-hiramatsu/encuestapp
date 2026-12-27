import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';
import Barra from '../components/Barra';
import Estado from '../components/Estado';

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

  if (!encuesta) return error ? <Aviso>{error}</Aviso> : <p className="text-gris">Cargando…</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/encuestas" className="enlace">Volver a mis encuestas</Link>
      <div className="mt-3 mb-7">
        <h1 className="titulo mb-3">{encuesta.titulo}</h1>
        {encuesta.descripcion && <p className="mb-3 text-lg text-gris wrap-anywhere">{encuesta.descripcion}</p>}
        <Estado activa={encuesta.activa} />
      </div>
      <Aviso>{error}</Aviso>

      <section className="tarjeta space-y-4">
        {encuesta.activa ? (
          <div className="flex flex-wrap gap-2">
            <input className="campo min-w-0 flex-1 basis-60" readOnly value={enlace} aria-label="Enlace para responder" onFocus={(e) => e.target.select()} />
            <button type="button" className="boton principal grow sm:grow-0" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar enlace'}</button>
          </div>
        ) : <p>La encuesta está cerrada y no recibe respuestas.</p>}
        <div className="flex flex-wrap gap-3">
          <Link to={`/encuestas/${id}/editar`} className="boton secundario">Editar</Link>
          <button type="button" className="boton secundario" onClick={cambiarEstado}>{encuesta.activa ? 'Cerrar encuesta' : 'Volver a abrir'}</button>
          <button type="button" className="boton rojo sm:ml-auto" onClick={eliminar}>Eliminar</button>
        </div>
      </section>

      <h2 className="pt-5 text-2xl font-bold tracking-tight">{encuesta.total} {encuesta.total === 1 ? 'respuesta' : 'respuestas'}</h2>
      {encuesta.resultados.map((p) => (
        <section key={p._id} className="tarjeta">
          <div className="mb-5">
            <h3 className="text-xl font-bold wrap-anywhere">{p.texto}</h3>
            {p.condicion && (
              <p className="mt-1 text-gris wrap-anywhere">Solo si respondieron “{p.condicion.opcion}” en “{encuesta.resultados[p.condicion.pregunta].texto}”</p>
            )}
            {p.respondieron < encuesta.total && <p className="mt-1 text-gris">Respondieron {p.respondieron} de {encuesta.total}</p>}
          </div>
          {p.textos?.length === 0 && <p className="text-gris">Sin respuestas todavía.</p>}
          {p.textos?.length > 0 && (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {p.textos.map((texto, i) => <li key={i} className="rounded-lg bg-fondo px-4 py-3 wrap-anywhere whitespace-pre-wrap">{texto}</li>)}
            </ul>
          )}
          {p.conteo && (
            <div className="space-y-4">
              {p.conteo.map(({ opcion, total }) => (
                <Barra key={opcion} opcion={opcion} detalle={String(total)} porcentaje={p.respondieron ? Math.round((total / p.respondieron) * 100) : 0} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
