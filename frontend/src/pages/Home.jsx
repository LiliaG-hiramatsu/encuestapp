import { Link } from 'react-router-dom';
import { haySesion } from '../api';
import Barra from '../components/Barra';

export default function Home() {
  return (
    <section className="grid items-center gap-12 py-4 md:grid-cols-[1.1fr_1fr] md:py-14">
      <div>
        <h1 className="text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl">Creá encuestas y compartilas con un enlace</h1>
        <p className="mt-5 max-w-md text-lg text-gris">
          Armá tus preguntas, enviá el enlace y mirá los resultados. Quienes responden no necesitan una cuenta.
        </p>
        <Link to={haySesion() ? '/crear' : '/register'} className="boton principal mt-8 px-6 py-3 text-lg">
          {haySesion() ? 'Crear una encuesta' : 'Empezar'}
        </Link>
      </div>

      {/* ejemplo ilustrativo de una pregunta con sus resultados */}
      <div aria-hidden="true" className="rounded-3xl bg-tinta p-5 sm:p-8">
        <div className="rounded-2xl bg-white p-5 sm:p-6">
          <p className="text-sm text-gris">Ejemplo</p>
          <p className="mt-1 mb-5 text-xl font-bold">¿Qué día nos juntamos?</p>
          <div className="space-y-4">
            <Barra opcion="Viernes" porcentaje={55} color="bg-naranja" />
            <Barra opcion="Sábado" porcentaje={30} />
            <Barra opcion="Domingo" porcentaje={15} color="bg-tinta" />
          </div>
        </div>
      </div>
    </section>
  );
}
