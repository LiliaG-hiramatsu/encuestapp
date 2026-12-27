import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';
import FormularioEncuesta from '../components/FormularioEncuesta';

export default function EditarEncuesta() {
  const { id } = useParams();
  const [encuesta, setEncuesta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/encuestas/${id}/resultados`)
      .then(({ data }) => setEncuesta(data.response))
      .catch((err) => setError(mensajeDeError(err)));
  }, [id]);

  if (!encuesta) return error ? <Aviso>{error}</Aviso> : <p>Cargando…</p>;

  return (
    <div className="pagina space-y-3">
      <Link to={`/encuestas/${id}`} className="enlace">Volver sin guardar</Link>
      <FormularioEncuesta
        encabezado="Editar encuesta"
        inicial={{ titulo: encuesta.titulo, descripcion: encuesta.descripcion, preguntas: encuesta.resultados }}
        preguntasFijas={encuesta.total > 0}
        guardar={(datos) => api.put(`/encuestas/${id}`, datos)}
      />
    </div>
  );
}
