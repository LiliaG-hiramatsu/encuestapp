// una opcion de respuesta con su cantidad de votos
export default function Barra({ opcion, detalle, porcentaje, color = 'bg-verde' }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4">
        <span className="wrap-anywhere">{opcion}</span>
        <span className="shrink-0 font-semibold tabular-nums">{porcentaje}%{detalle && <span className="font-normal text-gris"> ({detalle})</span>}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[#e6edf1]">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}
