import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { cerrarSesion, mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    setError('');
    setEnviando(true);
    cerrarSesion();
    try {
      const { data } = await api.post('/auth/login', datos);
      localStorage.setItem('token', data.response.token);
      navigate('/encuestas');
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta mx-auto max-w-md">
      <img src="/EncuestappIcon.png" alt="" className="mb-4 h-14 w-auto" />
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Iniciar sesión</h1>
      {state?.registrado && !error && (
        <p role="status" className="mb-4 rounded-lg bg-verde-claro px-4 py-3 text-verde-oscuro">Tu cuenta está lista. Ya podés entrar.</p>
      )}
      <Aviso>{error}</Aviso>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="etiqueta">Correo
          <input className="campo mt-1.5" type="email" name="email" autoComplete="email" required />
        </label>
        <label className="etiqueta">Contraseña
          <input className="campo mt-1.5" type="password" name="password" autoComplete="current-password" required />
        </label>
        <button className="boton principal w-full" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="mt-6 text-gris">¿No tenés cuenta? <Link to="/register" className="enlace">Registrate</Link></p>
    </div>
  );
}

export default Login;
