import { Link, Outlet, useNavigate } from 'react-router-dom';
import { cerrarSesion, haySesion } from '../api';

export default function Layout() {
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen flex-col bg-blue-50 text-gray-800">
      <nav className="flex flex-wrap items-center justify-between gap-3 bg-blue-900 px-4 py-3 text-white sm:px-6">
        <Link to="/"><img src="/EncuestappLogo.png" alt="EncuestApp, inicio" className="h-12 w-auto" /></Link>
        <div className="flex flex-wrap items-center gap-3">
          {haySesion() ? (
            <>
              <Link to="/encuestas" className="px-2 py-2 hover:underline">Mis encuestas</Link>
              <button type="button" onClick={salir} className="boton claro">Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-2 py-2 hover:underline">Iniciar sesión</Link>
              <Link to="/register" className="boton verde">Registrarse</Link>
            </>
          )}
        </div>
      </nav>
      <main className="mx-auto w-full max-w-3xl grow px-4 py-10">
        <Outlet />
      </main>
      <footer className="bg-blue-900 px-4 py-5 text-center text-white">
        Proyecto universitario desarrollado en equipo
      </footer>
    </div>
  );
}
