import { Link, Outlet, useNavigate } from 'react-router-dom';
import { cerrarSesion, haySesion } from '../api';

export default function Layout() {
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-borde bg-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="EncuestApp, inicio" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <img src="/EncuestappIcon.png" alt="" className="h-10 w-auto" />
            <span className="max-[27rem]:hidden">EncuestApp</span>
          </Link>
          <div className="flex items-center gap-1 text-sm sm:gap-2 sm:text-base">
            {haySesion() ? (
              <>
                <Link to="/encuestas" className="boton hover:bg-fondo">Mis encuestas</Link>
                <button type="button" onClick={salir} className="boton secundario">Cerrar sesión</button>
              </>
            ) : (
              <>
                <Link to="/login" className="boton hover:bg-fondo">Iniciar sesión</Link>
                <Link to="/register" className="boton principal">Registrarse</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl grow px-4 py-8 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-borde px-4 py-6 text-center text-sm text-balance text-gris">
        Proyecto colaborativo de la cátedra Computación en la Nube de la Tecnicatura Universitaria en Desarrollo de Software
      </footer>
    </div>
  );
}
