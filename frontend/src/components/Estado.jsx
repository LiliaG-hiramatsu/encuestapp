export default function Estado({ activa }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-sm font-semibold ${activa ? 'bg-verde-claro text-verde-oscuro' : 'bg-slate-200 text-slate-700'}`}>
      {activa ? 'Abierta' : 'Cerrada'}
    </span>
  );
}
