import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { haySesion } from './api';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MisEncuestas from './pages/MisEncuestas';
import CrearEncuesta from './pages/CrearEncuesta';
import EditarEncuesta from './pages/EditarEncuesta';
import Resultados from './pages/Resultados';
import Responder from './pages/Responder';

const ConSesion = () => haySesion() ? <Outlet /> : <Navigate to="/login" replace />;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/responder/:id" element={<Responder />} />
          <Route element={<ConSesion />}>
            <Route path="/encuestas" element={<MisEncuestas />} />
            <Route path="/encuestas/:id" element={<Resultados />} />
            <Route path="/encuestas/:id/editar" element={<EditarEncuesta />} />
            <Route path="/crear" element={<CrearEncuesta />} />
          </Route>
          <Route path="*" element={<p className="tarjeta pagina">Esta página no existe.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
