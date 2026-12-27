import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';
import Estado from '../components/Estado';

const fecha = (valor) => new Date(valor).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });

export default function MisEncuestas() {
  const [encuestas, setEncuestas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/encuestas')
      .then(({ data }) => setEncuestas(data.response))
      .catch((err) => setError(mensajeDeError(err)));
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="titulo">Mis encuestas</h1>
        {encuestas?.length > 0 && <Link to="/crear" className="boton principal">Crear encuesta</Link>}
      </div>
      <Aviso>{error}</Aviso>
      {!encuestas && !error && <p className="text-gris">Cargando…</p>}
      {encuestas?.length === 0 && (
        <div className="tarjeta py-12 text-center sm:py-16">
          <p className="text-xl font-bold">Todavía no creaste ninguna encuesta</p>
          <p className="mt-2 mb-6 text-gris">Cuando crees una, vas a ver acá cuántas respuestas recibió.</p>
          <Link to="/crear" className="boton principal">Crear encuesta</Link>
        </div>
      )}
      <ul className="space-y-3">
        {encuestas?.map((encuesta) => (
          <li key={encuesta._id}>
            <Link to={`/encuestas/${encuesta._id}`} className="flex items-center justify-between gap-5 rounded-2xl border border-borde bg-white p-5 transition-colors hover:border-verde">
              <div className="min-w-0">
                <p className="mb-2 text-lg leading-snug font-bold wrap-anywhere">{encuesta.titulo}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gris">
                  <Estado activa={encuesta.activa} />
                  <span>{fecha(encuesta.fechaCreacion)}</span>
                </div>
              </div>
              <p className="shrink-0 text-center text-sm text-gris">
                <span className="block text-3xl font-bold text-tinta tabular-nums">{encuesta.total}</span>
                {encuesta.total === 1 ? 'respuesta' : 'respuestas'}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
