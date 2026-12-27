import { Link } from 'react-router-dom';
import { haySesion } from '../api';

export default function Home() {
  return (
    <section className="tarjeta">
      <h1 className="mb-4 text-3xl font-bold text-blue-900">Creá encuestas y compartilas con un enlace</h1>
      <p className="mb-6">
        Armá tus preguntas, enviá el enlace y mirá los resultados. Quienes responden no necesitan una cuenta.
      </p>
      <Link to={haySesion() ? '/crear' : '/register'} className="boton verde">
        {haySesion() ? 'Crear una encuesta' : 'Empezar'}
      </Link>
    </section>
  );
}
