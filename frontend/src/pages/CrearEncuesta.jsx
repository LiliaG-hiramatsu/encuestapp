import api from '../api';
import FormularioEncuesta from '../components/FormularioEncuesta';

export default function CrearEncuesta() {
  return <FormularioEncuesta encabezado="Crear encuesta" guardar={(datos) => api.post('/encuestas', datos)} />;
}
