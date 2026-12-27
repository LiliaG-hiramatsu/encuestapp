import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

const TIPOS = {
  texto: 'Respuesta escrita',
  opciones: 'Elegir una opción',
  multiple: 'Elegir varias opciones',
};

export default function CrearEncuesta() {
  const navigate = useNavigate();
  const siguienteId = useRef(1);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [preguntas, setPreguntas] = useState([{ id: 0, tipo: 'texto', texto: '', opciones: ['', ''] }]);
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
      const { data } = await api.post('/encuestas', {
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <h1 className="text-3xl font-bold text-blue-900">Crear encuesta</h1>
      <div className="tarjeta space-y-4">
        <label className="block">Título
          <input className="campo mt-1" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required />
        </label>
        <label className="block">Descripción (opcional)
          <textarea className="campo mt-1" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} />
        </label>
      </div>

      {preguntas.map((p, i) => (
        <fieldset key={p.id} className="tarjeta space-y-4">
          <legend className="sr-only">Pregunta {i + 1}</legend>
          <label className="block">Pregunta {i + 1}
            <input className="campo mt-1" value={p.texto} onChange={(e) => cambiar(p.id, { texto: e.target.value })} maxLength={300} required />
          </label>
          <label className="block">Tipo de respuesta
            <select className="campo mt-1" value={p.tipo} onChange={(e) => cambiar(p.id, { tipo: e.target.value })}>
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
                  {p.opciones.length > 2 && (
                    <button type="button" className="boton rojo" aria-label={`Quitar opción ${j + 1}`} onClick={() => cambiar(p.id, { opciones: p.opciones.filter((_, k) => k !== j) })}>Quitar</button>
                  )}
                </div>
              ))}
              {p.opciones.length < 20 && (
                <button type="button" className="boton claro" onClick={() => cambiar(p.id, { opciones: [...p.opciones, ''] })}>Agregar opción</button>
              )}
            </div>
          )}
          {preguntas.length > 1 && (
            <button type="button" className="boton rojo" onClick={() => setPreguntas(preguntas.filter(({ id }) => id !== p.id))}>Quitar pregunta</button>
          )}
        </fieldset>
      ))}

      <Aviso>{error}</Aviso>
      <div className="flex flex-wrap gap-3">
        {preguntas.length < 30 && <button type="button" className="boton claro" onClick={agregar}>Agregar pregunta</button>}
        <button className="boton verde" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar encuesta'}</button>
      </div>
    </form>
  );
}
