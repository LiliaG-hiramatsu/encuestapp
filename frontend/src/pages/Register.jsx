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
    <div className="tarjeta mx-auto max-w-md">
      <img src="/EncuestappIcon.png" alt="" className="mb-4 h-14 w-auto" />
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Crear cuenta</h1>
      <Aviso>{error}</Aviso>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
        <label className="etiqueta">Nombre
          <input className="campo mt-1.5" name="nombre" autoComplete="given-name" minLength={2} maxLength={40} required />
        </label>
        <label className="etiqueta">Apellido
          <input className="campo mt-1.5" name="apellido" autoComplete="family-name" minLength={2} maxLength={40} required />
        </label>
        </div>
        <label className="etiqueta">Correo
          <input className="campo mt-1.5" type="email" name="email" autoComplete="email" maxLength={100} required />
        </label>
        <label className="etiqueta">Contraseña (8 caracteres o más)
          <input className="campo mt-1.5" type="password" name="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        <label className="etiqueta">Repetir contraseña
          <input className="campo mt-1.5" type="password" name="confirmPassword" autoComplete="new-password" required />
        </label>
        <button className="boton principal w-full" disabled={enviando}>{enviando ? 'Creando…' : 'Registrarme'}</button>
      </form>
      <p className="mt-6 text-gris">¿Ya tenés cuenta? <Link to="/login" className="enlace">Iniciá sesión</Link></p>
    </div>
  );
}

export default Register;
