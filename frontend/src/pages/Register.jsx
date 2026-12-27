import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { mensajeDeError } from '../api';
import Aviso from '../components/Aviso';

function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const { confirmPassword, ...datos } = Object.fromEntries(new FormData(e.currentTarget));
    if (datos.password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setError('');
    setEnviando(true);
    try {
      await api.post('/auth/registro', datos);
      navigate('/login', { state: { registrado: true } });
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <div className="tarjeta mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-semibold">Crear cuenta</h1>
      <Aviso>{error}</Aviso>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">Nombre
          <input className="campo mt-1" name="nombre" autoComplete="given-name" minLength={2} maxLength={40} required />
        </label>
        <label className="block">Apellido
          <input className="campo mt-1" name="apellido" autoComplete="family-name" minLength={2} maxLength={40} required />
        </label>
        <label className="block">Correo
          <input className="campo mt-1" type="email" name="email" autoComplete="email" maxLength={100} required />
        </label>
        <label className="block">Contraseña (8 caracteres o más)
          <input className="campo mt-1" type="password" name="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        <label className="block">Repetir contraseña
          <input className="campo mt-1" type="password" name="confirmPassword" autoComplete="new-password" required />
        </label>
        <button className="boton verde w-full" disabled={enviando}>{enviando ? 'Creando…' : 'Registrarme'}</button>
      </form>
      <p className="mt-4">¿Ya tenés cuenta? <Link to="/login" className="text-blue-700 underline">Iniciá sesión</Link></p>
    </div>
  );
}

export default Register;
