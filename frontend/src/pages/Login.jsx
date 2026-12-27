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
    <div className="tarjeta mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-semibold">Iniciar sesión</h1>
      {state?.registrado && !error && (
        <p role="status" className="mb-4 rounded bg-green-50 p-3 text-green-800">Tu cuenta está lista. Ya podés entrar.</p>
      )}
      <Aviso>{error}</Aviso>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">Correo
          <input className="campo mt-1" type="email" name="email" autoComplete="email" required />
        </label>
        <label className="block">Contraseña
          <input className="campo mt-1" type="password" name="password" autoComplete="current-password" required />
        </label>
        <button className="boton azul w-full" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="mt-4">¿No tenés cuenta? <Link to="/register" className="text-blue-700 underline">Registrate</Link></p>
    </div>
  );
}

export default Login;
