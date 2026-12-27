import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

export default function MisEncuestas() {
  const [encuestas, setEncuestas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/encuestas')
      .then(({ data }) => setEncuestas(data.response))
      .catch((err) => setError(mensajeDeError(err)));
  }, []);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-blue-900">Mis encuestas</h1>
        <Link to="/crear" className="boton verde">Crear encuesta</Link>
      </div>
      <Aviso>{error}</Aviso>
      {!encuestas && !error && <p>Cargando…</p>}
      {encuestas?.length === 0 && <p className="tarjeta">Todavía no creaste ninguna encuesta.</p>}
      <ul className="space-y-3">
        {encuestas?.map((encuesta) => (
          <li key={encuesta._id}>
            <Link to={`/encuestas/${encuesta._id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded bg-white p-5 shadow hover:bg-blue-100">
              <span className="text-lg font-semibold wrap-anywhere">{encuesta.titulo}</span>
              <span>{encuesta.total} {encuesta.total === 1 ? 'respuesta' : 'respuestas'}{!encuesta.activa && ', cerrada'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
